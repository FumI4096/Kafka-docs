/**
 * Detailed configuration reference data for mimon/kafka-logger and mimon/kafka-filter.
 */

export const CONFIG_REFERENCE = {
  logger: {
    publishCmd: 'php artisan vendor:publish --tag=kafka-logger-config',
    publishPath: 'config/kafka-logger.php',
    groups: [
      {
        title: 'Core & Topics',
        rows: [
          ['KAFKA_LOGGER_APP_CODE', 'app_code', "'APP'", 'Required. UPPER_SNAKE_CASE service identifier attached to every log and Pulse event.'],
          ['KAFKA_LOGGER_ENVIRONMENT', 'environment', 'APP_ENV', 'Optional. Environment label (PRODUCTION, STAGING, LOCAL). Defaults to uppercase APP_ENV.'],
          ['KAFKA_LOGGER_DEFAULT_TOPIC', 'default_topic', "'app.logs'", 'Default Kafka topic for structured application logs.'],
          ['KAFKA_LOGGER_PRODUCE', 'produce_to_kafka', 'true', 'Master switch to enable/disable producing messages to Kafka.'],
          ['KAFKA_LOGGER_AUTO_LOG_AUTH', 'auto_log_auth', 'true', 'Automatically log Laravel Login, Failed, and Logout authentication events.'],
          ['KAFKA_LOGGER_AUTO_LOG_ERRORS', 'auto_log_errors', 'true', 'Automatically forward unhandled exceptions and Log::error() calls to Kafka.'],
        ],
      },
      {
        title: 'Validation, Privacy & Size Limits',
        rows: [
          ['KAFKA_LOGGER_AUTO_VALIDATE', 'auto_validate', 'true', 'Validate outgoing payloads against the structured log contract before publishing.'],
          ['KAFKA_LOGGER_STRICT_VALIDATION', 'strict_validation', 'APP_ENV=local', 'Throw InvalidArgumentException on invalid payloads; when false, drops with warning.'],
          ['KAFKA_LOGGER_CONTEXT_MODE', 'context_mode', "'redact'", "Auto error context handling: 'redact' (default), 'allowlist', or 'none'."],
          ['KAFKA_LOGGER_INCLUDE_SQL', 'include_sql', 'false', 'Include parameterized SQL (with ? placeholders, never bound values) on DB errors.'],
          ['KAFKA_LOGGER_MAX_PAYLOAD_BYTES', 'max_payload_bytes', '900000', 'Maximum JSON payload size in bytes before trimming message, trace, and metadata.'],
          ['KAFKA_LOGGER_MAX_TRACE_FRAMES', 'max_trace_frames', '25', 'Maximum number of stack trace frames attached to exception logs.'],
          ['(config array)', 'redact_keys', '20 keys', 'Word-boundary keys masked with [REDACTED] (password, token, secret, api_key, etc.).'],
        ],
      },
      {
        title: 'Failure Handling, Deduplication & Rate Limiting',
        rows: [
          ['KAFKA_LOGGER_PRODUCER_TIMEOUT_MS', 'producer_timeout_ms', '1500', 'Max milliseconds a single publish waits on the Kafka broker.'],
          ['KAFKA_LOGGER_CIRCUIT_BREAKER_SECONDS', 'circuit_breaker_seconds', '30', 'Skip Kafka for N seconds after a broker failure so outages never stall requests (0 = off).'],
          ['KAFKA_LOGGER_ASYNC', 'async', 'false', 'Dispatch Kafka publishing to a queued Laravel job (requires a real queue worker).'],
          ['KAFKA_LOGGER_ERROR_DEDUP_ENABLED', 'error_dedup.enabled', 'true', 'Coalesce repeated identical error bursts within a sliding window.'],
          ['KAFKA_LOGGER_ERROR_DEDUP_WINDOW_MS', 'error_dedup.window_ms', '1500', 'Sliding burst coalescing window in milliseconds.'],
          ['KAFKA_LOGGER_ERROR_DEDUP_MAX_BURST_MS', 'error_dedup.max_burst_ms', '60000', 'Maximum continuous storm cap before forcing a coalesced flush.'],
          ['KAFKA_LOGGER_ERROR_DEDUP_LEVELS', 'error_dedup.levels', 'ERROR,CRITICAL', 'Comma-separated severity levels eligible for burst deduplication.'],
          ['KAFKA_LOGGER_ERROR_DEDUP_FLUSH_MODE', 'error_dedup.flush_mode', "'auto'", "Flush strategy: 'auto', 'delayed_job', or 'sync'."],
          ['KAFKA_LOGGER_ERROR_DEDUP_INCLUDE_FILE_LINE', 'error_dedup.include_file_line', 'true', 'Include file path and line number in the error deduplication fingerprint.'],
          ['KAFKA_LOGGER_RATE_LIMIT_MAX', 'rate_limit_max', '5', 'Max distinct burst windows allowed per fingerprint within rate_limit_seconds (0 = off).'],
          ['KAFKA_LOGGER_RATE_LIMIT_SECONDS', 'rate_limit_seconds', '60', 'Rolling ceiling window in seconds for sustained error floods.'],
          ['KAFKA_LOGGER_RATE_LIMIT_LEVELS', 'rate_limit_levels', 'ERROR,CRITICAL', 'Comma-separated levels subject to the secondary sustained-flood rate limit.'],
        ],
      },
      {
        title: 'Pulse APM Telemetry',
        rows: [
          ['KAFKA_LOGGER_PULSE_ENABLED', 'pulse.enabled', 'true', 'Enable zero-config Pulse APM recorders and throttled server vitals heartbeats.'],
          ['KAFKA_LOGGER_PULSE_TOPIC', 'pulse.topic', "'app.pulse'", 'Dedicated Kafka topic for PULSE_* performance and heartbeat events.'],
          ['KAFKA_LOGGER_PULSE_SLOW_REQUESTS', 'pulse.slow_requests.enabled', 'true', 'Record HTTP requests exceeding the slow request threshold.'],
          ['KAFKA_LOGGER_PULSE_SLOW_REQUEST_MS', 'pulse.slow_requests.threshold_ms', '1000', 'Slow HTTP request threshold in milliseconds.'],
          ['KAFKA_LOGGER_PULSE_SLOW_QUERIES', 'pulse.slow_queries.enabled', 'true', 'Record SQL queries exceeding the slow query threshold.'],
          ['KAFKA_LOGGER_PULSE_SLOW_QUERY_MS', 'pulse.slow_queries.threshold_ms', '500', 'Slow SQL query threshold in milliseconds.'],
          ['KAFKA_LOGGER_PULSE_SLOW_JOBS', 'pulse.slow_jobs.enabled', 'true', 'Record queued jobs exceeding the slow job threshold.'],
          ['KAFKA_LOGGER_PULSE_SLOW_JOB_MS', 'pulse.slow_jobs.threshold_ms', '1000', 'Slow queued job threshold in milliseconds.'],
          ['KAFKA_LOGGER_PULSE_SLOW_OUTGOING', 'pulse.slow_outgoing_requests.enabled', 'true', 'Record outbound HTTP client calls exceeding the threshold.'],
          ['KAFKA_LOGGER_PULSE_SLOW_OUTGOING_MS', 'pulse.slow_outgoing_requests.threshold_ms', '1000', 'Slow outbound HTTP request threshold in milliseconds.'],
          ['KAFKA_LOGGER_PULSE_USAGE_ROLLUP', 'pulse.usage_rollup.enabled', 'true', 'Periodically flush aggregated request/user usage rollups.'],
          ['KAFKA_LOGGER_PULSE_FLUSH_SECONDS', 'pulse.usage_rollup.flush_interval_seconds', '60', 'Flush interval in seconds for usage rollups.'],
          ['KAFKA_LOGGER_PULSE_SERVER_HEARTBEAT', 'pulse.server_heartbeat.enabled', 'true', 'Emit throttled CPU, RAM, and disk usage heartbeats during normal traffic.'],
          ['KAFKA_LOGGER_PULSE_HEARTBEAT_SECONDS', 'pulse.server_heartbeat.interval_seconds', '60', 'Minimum interval in seconds between server vitals heartbeats.'],
          ['KAFKA_LOGGER_PULSE_DISK_PATH', 'pulse.server_heartbeat.disk_path', "'/'", 'Filesystem mount path measured for disk utilization.'],
        ],
      },
    ],
  },

  filter: {
    publishCmd: 'php artisan vendor:publish --tag=kafka-filter-config',
    publishPath: 'config/kafka-filter.php',
    groups: [
      {
        title: 'Core & Runtime Behavior',
        rows: [
          ['KAFKA_FILTER_MODE', 'mode', "'standalone'", "'standalone' (full Filament CRUD) or 'consumer' (read-only UI synced via Kafka)."],
          ['KAFKA_FILTER_TABLE', 'table_name', "'kafka_filter_rules'", 'Database table name storing local and remotely synced filter rules.'],
          ['KAFKA_FILTER_CACHE_TTL', 'cache_ttl', '60', 'Seconds to cache active topic rules (0 disables caching; auto-busted on sync/save).'],
          ['KAFKA_FILTER_UNMATCHED_BEHAVIOR', 'unmatched_topic_behavior', "'allow_all'", "Behavior when a topic has no active rules: 'allow_all' (pass through) or 'deny_all' (drop)."],
          ['(config array)', 'suggested_fields', 'array', 'Autocomplete field path suggestions shown in the Filament rule builder UI.'],
        ],
      },
      {
        title: 'Event-Driven Remote Sync (sync.*)',
        rows: [
          ['KAFKA_FILTER_SYNC_ENABLED', 'sync.enabled', 'true', 'Enable/disable the kafka-filter:consume background sync command.'],
          ['KAFKA_FILTER_BROKERS', 'sync.brokers', 'KAFKA_BROKERS', 'Kafka broker list; falls back to KAFKA_BROKERS, then localhost:9092.'],
          ['KAFKA_FILTER_SYNC_TOPIC', 'sync.topic', "'kafka.filter-rules'", 'Kafka topic where KAFKA_FILTER_RULES_SYNCED snapshots are published.'],
          ['KAFKA_FILTER_APP_CODE', 'sync.app_code', 'KAFKA_LOGGER_APP_CODE', 'Target app code matched against incoming snapshot payloads.'],
          ['KAFKA_FILTER_SYNC_GROUP_ID', 'sync.group_id', '{APP_CODE}.kafka-filter-sync', 'Consumer group ID for kafka-filter:consume (optional explicit override).'],
          ['KAFKA_FILTER_SYNC_OFFSET_RESET', 'sync.auto_offset_reset', "'earliest'", "Offset reset policy ('earliest' ensures fresh deploys catch compacted snapshots)."],
          ['KAFKA_FILTER_SECURITY_PROTOCOL', 'sync.security_protocol', 'KAFKA_SECURITY_PROTOCOL', "Broker security protocol ('PLAINTEXT', 'SASL_SSL', etc.)."],
          ['KAFKA_FILTER_SASL_MECHANISMS', 'sync.sasl_mechanisms', 'KAFKA_MECHANISMS', "SASL mechanism ('PLAIN', 'SCRAM-SHA-256', 'SCRAM-SHA-512')."],
          ['KAFKA_FILTER_SASL_USERNAME', 'sync.sasl_username', 'KAFKA_USERNAME', 'SASL username / API key (inherits KAFKA_USERNAME).'],
          ['KAFKA_FILTER_SASL_PASSWORD', 'sync.sasl_password', 'KAFKA_PASSWORD', 'SASL password / API secret (inherits KAFKA_PASSWORD).'],
        ],
      },
    ],
  },
};
