import { ServerCallback } from 'ssh2';

declare module 'ssh2' {
    interface Client {
        end(reason?: number | null, message?: string, lang?: string): this;
    }

    interface Connection {
        end(reason?: number | null, message?: string, lang?: string): this;
        openssh_authAgent(callback: ServerCallback): void;
    }

    interface ServerConfig {
        /** Enable PROXY protocol (v1/v2) header parsing on incoming connections.
         *  When true, the server will parse PROXY headers sent by load balancers
         *  (e.g. AWS NLB) to extract the real client IP/port. Default: false. */
        proxyProtocol?: boolean;
    }

    interface ClientInfo {
        /** The IP address of the proxy/load balancer that forwarded the connection.
         *  Only present when proxyProtocol is enabled and a PROXY header was parsed. */
        proxyAddress?: string;
        /** The port of the proxy/load balancer that forwarded the connection.
         *  Only present when proxyProtocol is enabled and a PROXY header was parsed. */
        proxyPort?: number;
    }

    namespace utils {
        /** Disconnect reason codes (RFC 4253 section 11.1) for `end()`. */
        const DISCONNECT_REASON: {
            readonly HOST_NOT_ALLOWED_TO_CONNECT: 1;
            readonly PROTOCOL_ERROR: 2;
            readonly KEY_EXCHANGE_FAILED: 3;
            readonly RESERVED: 4;
            readonly MAC_ERROR: 5;
            readonly COMPRESSION_ERROR: 6;
            readonly SERVICE_NOT_AVAILABLE: 7;
            readonly PROTOCOL_VERSION_NOT_SUPPORTED: 8;
            readonly HOST_KEY_NOT_VERIFIABLE: 9;
            readonly CONNECTION_LOST: 10;
            readonly BY_APPLICATION: 11;
            readonly TOO_MANY_CONNECTIONS: 12;
            readonly AUTH_CANCELED_BY_USER: 13;
            readonly NO_MORE_AUTH_METHODS_AVAILABLE: 14;
            readonly ILLEGAL_USER_NAME: 15;
        };
    }
}

export * from 'ssh2';
