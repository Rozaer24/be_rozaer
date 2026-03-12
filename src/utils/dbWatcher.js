const Post = require('../models/Post');
const indexingService = require('./indexingService');
const logger = require('./logger');
const config = require('../config/config');

/**
 * Database Watcher for Post collection
 * Uses MongoDB Change Streams when available (replica set),
 * Falls back to polling for standalone MongoDB instances
 */
class DbWatcher {
    constructor() {
        this.changeStream = null;
        this.isWatching = false;
        this.lastCheckedId = null;
        this.pollingInterval = null;
        this.usePolling = false;
        this.POLLING_INTERVAL_MS = 10000; // Check every 10 seconds
    }

    /**
     * Construct the full public URL for a post
     * @param {string} slug - The post slug
     * @returns {string} - The full public URL
     */
    constructPostUrl(slug) {
        const baseUrl = config.baseUrl.replace(/\/$/, ''); // Remove trailing slash
        return `${baseUrl}/${slug}`;
    }

    /**
     * Handle a new post and submit for indexing
     * @param {Object} post - The post document
     */
    async handleNewPost(post) {
        try {
            const { slug, postId, blogContent } = post;
            const title = blogContent?.title || 'Untitled';

            if (!slug) {
                logger.warn(`New post inserted without slug. PostId: ${postId}`);
                return;
            }

            const postUrl = this.constructPostUrl(slug);

            logger.info(`New post detected: "${title}"`);
            logger.info(`Post URL: ${postUrl}`);

            // Submit the URL to Google Indexing API
            const result = await indexingService.submitUrlForIndexing(postUrl);

            if (result.success) {
                logger.info(`✓ Successfully submitted for indexing: ${postUrl}`);
            } else {
                logger.error(`✗ Failed to submit for indexing: ${postUrl}`);
            }
        } catch (error) {
            logger.error('Error handling new post:', error.message);
        }
    }

    /**
     * Handle a Change Stream insert event
     * @param {Object} changeEvent - The MongoDB change stream event
     */
    async handleInsert(changeEvent) {
        const fullDocument = changeEvent.fullDocument;

        if (!fullDocument) {
            logger.warn('Change event received but fullDocument is missing');
            return;
        }

        await this.handleNewPost(fullDocument);
    }

    /**
     * Start watching using Change Streams (for replica sets)
     */
    async startChangeStream() {
        try {
            // Initialize the indexing service first
            await indexingService.initialize();

            // Create Change Stream pipeline to only watch for inserts
            const pipeline = [
                {
                    $match: {
                        operationType: 'insert',
                    },
                },
            ];

            // Start the change stream with fullDocument option
            this.changeStream = Post.watch(pipeline, {
                fullDocument: 'updateLookup',
            });

            // Handle change events
            this.changeStream.on('change', async (change) => {
                logger.info(`Change detected: ${change.operationType}`);

                if (change.operationType === 'insert') {
                    await this.handleInsert(change);
                }
            });

            // Handle errors - fall back to polling
            this.changeStream.on('error', (error) => {
                logger.error('Change stream error:', error.message);

                if (error.message.includes('replica set')) {
                    logger.warn('Change Streams not supported. Falling back to polling...');
                    this.usePolling = true;
                    this.changeStream = null;
                    this.startPolling();
                } else {
                    // For other errors, attempt to restart
                    this.isWatching = false;
                    setTimeout(() => {
                        logger.info('Attempting to restart Post watcher...');
                        this.startWatching();
                    }, 5000);
                }
            });

            // Handle close
            this.changeStream.on('close', () => {
                if (!this.usePolling) {
                    logger.info('Post change stream closed');
                    this.isWatching = false;
                }
            });

            this.isWatching = true;
            logger.info('═══════════════════════════════════════════════');
            logger.info('  Post Watcher Started (Change Streams) 👁️');
            logger.info('  Listening for new posts to submit to Google...');
            logger.info('═══════════════════════════════════════════════');

            return true;
        } catch (error) {
            logger.error('Failed to start Change Stream:', error.message);

            if (error.message.includes('replica set')) {
                logger.warn('Change Streams not supported. Falling back to polling...');
                this.usePolling = true;
                return this.startPolling();
            }

            return false;
        }
    }

    /**
     * Start polling for new posts (fallback for standalone MongoDB)
     */
    async startPolling() {
        try {
            // Initialize the indexing service
            await indexingService.initialize();

            // Get the latest post ID to start from
            const latestPost = await Post.findOne({}).sort({ _id: -1 }).lean();
            if (latestPost) {
                this.lastCheckedId = latestPost._id;
                logger.info(`Polling starting from post ID: ${this.lastCheckedId}`);
            }

            // Start polling interval
            this.pollingInterval = setInterval(async () => {
                await this.pollForNewPosts();
            }, this.POLLING_INTERVAL_MS);

            this.isWatching = true;
            logger.info('═══════════════════════════════════════════════');
            logger.info('  Post Watcher Started (Polling Mode) 👁️');
            logger.info(`  Checking for new posts every ${this.POLLING_INTERVAL_MS / 1000}s...`);
            logger.info('═══════════════════════════════════════════════');

            return true;
        } catch (error) {
            logger.error('Failed to start polling:', error.message);
            return false;
        }
    }

    /**
     * Poll for new posts since last check
     */
    async pollForNewPosts() {
        try {
            const query = this.lastCheckedId
                ? { _id: { $gt: this.lastCheckedId } }
                : {};

            const newPosts = await Post.find(query)
                .sort({ _id: 1 })
                .lean();

            if (newPosts.length > 0) {
                logger.info(`Found ${newPosts.length} new post(s)`);

                for (const post of newPosts) {
                    await this.handleNewPost(post);
                    this.lastCheckedId = post._id;
                }
            }
        } catch (error) {
            logger.error('Error polling for new posts:', error.message);
        }
    }

    /**
     * Start watching the Post collection for changes
     * Automatically chooses Change Streams or Polling based on MongoDB configuration
     * @returns {boolean} - Whether the watcher started successfully
     */
    async startWatching() {
        if (this.isWatching) {
            logger.warn('Post watcher is already running');
            return false;
        }

        // Try Change Streams first, fall back to polling if not supported
        return this.startChangeStream();
    }

    /**
     * Stop watching the Post collection
     */
    async stopWatching() {
        if (this.changeStream) {
            await this.changeStream.close();
            this.changeStream = null;
        }

        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }

        this.isWatching = false;
        logger.info('Post watcher stopped');
    }

    /**
     * Check if the watcher is currently active
     * @returns {boolean}
     */
    isActive() {
        return this.isWatching;
    }
}

// Export a singleton instance
module.exports = new DbWatcher();
