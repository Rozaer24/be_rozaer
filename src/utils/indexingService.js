const { google } = require('googleapis');
const logger = require('./logger');

/**
 * Google Indexing API Service
 * Uses environment variables for authentication (more secure than JSON file)
 */
class IndexingService {
    constructor() {
        this.auth = null;
        this.indexing = null;
        this.initialized = false;
    }

    /**
     * Initialize the Google Auth client and Indexing API
     */
    async initialize() {
        if (this.initialized) return;

        try {
            const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
            let privateKey = process.env.GOOGLE_PRIVATE_KEY;
            const privateKeyBase64 = process.env.GOOGLE_PRIVATE_KEY_BASE64;

            // Support base64-encoded private key (preferred for platforms like Coolify)
            if (privateKeyBase64) {
                privateKey = Buffer.from(privateKeyBase64, 'base64').toString('utf8');
                logger.info('Using base64-decoded private key');
            }

            if (!clientEmail || !privateKey) {
                throw new Error(
                    `Missing credentials. GOOGLE_CLIENT_EMAIL: ${clientEmail ? 'set' : 'missing'}, GOOGLE_PRIVATE_KEY: ${privateKey ? 'set' : 'missing'}`
                );
            }

            // Handle different formats of the private key
            // Remove surrounding quotes if present (some .env parsers add them)
            if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
                privateKey = privateKey.slice(1, -1);
            }
            if (privateKey.startsWith("'") && privateKey.endsWith("'")) {
                privateKey = privateKey.slice(1, -1);
            }

            // Replace escaped newlines with actual newlines
            privateKey = privateKey.replace(/\\n/g, '\n');

            // Create auth client using environment variables
            this.auth = new google.auth.GoogleAuth({
                credentials: {
                    client_email: clientEmail,
                    private_key: privateKey,
                },
                scopes: ['https://www.googleapis.com/auth/indexing'],
            });

            // Initialize the Indexing API client
            this.indexing = google.indexing({
                version: 'v3',
                auth: this.auth,
            });

            this.initialized = true;
            logger.info('Google Indexing Service initialized successfully (using env credentials)');
        } catch (error) {
            logger.error('Failed to initialize Google Indexing Service:', error.message);
            throw error;
        }
    }

    /**
     * Submit a URL for indexing (URL_UPDATED notification)
     * @param {string} url - The full URL to submit for indexing
     * @returns {Object} - The API response data
     */
    async submitUrlForIndexing(url) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            logger.info(`Submitting URL for indexing: ${url}`);

            const response = await this.indexing.urlNotifications.publish({
                requestBody: {
                    url: url,
                    type: 'URL_UPDATED',
                },
            });

            logger.info(`Successfully submitted URL for indexing: ${url}`);
            logger.info(`Response: ${JSON.stringify(response.data)}`);

            return {
                success: true,
                url: url,
                data: response.data,
            };
        } catch (error) {
            logger.error(`Failed to submit URL for indexing: ${url}`);
            logger.error(`Error: ${error.message}`);

            // Log more details if available
            if (error.response) {
                logger.error(`Status: ${error.response.status}`);
                logger.error(`Data: ${JSON.stringify(error.response.data)}`);
            }

            return {
                success: false,
                url: url,
                error: error.message,
            };
        }
    }

    /**
     * Request URL removal from index
     * @param {string} url - The full URL to remove
     * @returns {Object} - The API response data
     */
    async requestUrlRemoval(url) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            logger.info(`Requesting URL removal: ${url}`);

            const response = await this.indexing.urlNotifications.publish({
                requestBody: {
                    url: url,
                    type: 'URL_DELETED',
                },
            });

            logger.info(`Successfully requested URL removal: ${url}`);
            return {
                success: true,
                url: url,
                data: response.data,
            };
        } catch (error) {
            logger.error(`Failed to request URL removal: ${url}`);
            logger.error(`Error: ${error.message}`);

            return {
                success: false,
                url: url,
                error: error.message,
            };
        }
    }

    /**
     * Get the notification metadata for a URL
     * @param {string} url - The URL to check
     * @returns {Object} - The metadata response
     */
    async getUrlNotificationMetadata(url) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            const response = await this.indexing.urlNotifications.getMetadata({
                url: url,
            });

            return {
                success: true,
                url: url,
                data: response.data,
            };
        } catch (error) {
            logger.error(`Failed to get metadata for URL: ${url}`);
            return {
                success: false,
                url: url,
                error: error.message,
            };
        }
    }
}

// Export a singleton instance
module.exports = new IndexingService();
