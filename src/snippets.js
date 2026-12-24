/**
 * Clean snippet builders for static & interactive code blocks.
 * Using array joins keeps source indentation neat without whitespace artifacts.
 */

export const STATIC_SNIPPETS = {
  'logger-composer': [
    'composer require mimon/kafka-logger',
    'php artisan kafka-logger:install',
  ].join('\n'),

  'logger-usage': [
    'use Mimon\\KafkaLogger\\Facades\\KafkaLogger;',
    '',
    "KafkaLogger::event('INVOICE_PAID')",
    '    ->info()',
    "    ->message('Payment settled for invoice #1042.')",
    "    ->withMetadata(['invoice_id' => 1042, 'currency' => 'USD'])",
    '    ->send();',
  ].join('\n'),

  'filter-install': [
    'composer require mimon/kafka-filter',
    'php artisan vendor:publish --tag=kafka-filter-migrations',
    'php artisan migrate',
  ].join('\n'),

  'filter-apply': [
    'use Mimon\\KafkaFilter\\Facades\\KafkaFilter;',
    '',
    "$filtered = KafkaFilter::apply('orders.events', $payload);",
    'if ($filtered === null) {',
    '    return; // Dropped — did not match active filter rules',
    '}',
    '',
    '// Only allowlisted fields & matching nested items remain',
    'processOrder($filtered);',
  ].join('\n'),

  'contract-logger': JSON.stringify(
    {
      log_id: '019b7a2c-90f1-7b32-901a-123456789abc',
      timestamp: '2026-12-24T12:00:00+00:00',
      environment: 'PRODUCTION',
      application: {
        code: 'BILLING_API',
        component: 'APPLICATION_LOGIC',
        host_ip: '10.0.1.24',
      },
      event: {
        type: 'INVOICE_PAID',
        level: 'INFO',
        message: 'Payment settled for invoice #1042.',
      },
      trace: { trace_id: 'tr-98ab12', span_id: 'sp-4f2c1a' },
      metadata: { invoice_id: 1042, currency: 'USD' },
    },
    null,
    2
  ),

  'contract-filter': JSON.stringify(
    {
      event: 'KAFKA_FILTER_RULES_SYNCED',
      schema_version: 1,
      app_code: 'BILLING_API',
      synced_at: '2026-12-24T12:00:00Z',
      rules_count: 1,
      rules: [
        {
          remote_rule_id: 14,
          name: 'Active High-Value Orders',
          topic: 'orders.events',
          match_mode: 'all',
          filter_rules: [
            { field: 'total', operator: 'greater_than', value: '100' },
          ],
          allowed_fields: ['id', 'total', 'items.*.sku'],
          filter_nested_arrays: true,
          is_active: true,
          priority: 1,
        },
      ],
    },
    null,
    2
  ),
};

export function normalizeAppCode(raw) {
  const cleaned = (raw || 'MY_APP')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return cleaned || 'MY_APP';
}

export function buildDynamicSnippets({ appCode, envVal, brokers, filterMode, security }) {
  const envLines = [`KAFKA_BROKERS=${brokers}`];

  if (security === 'SASL_SSL') {
    envLines.push(
      'KAFKA_SECURITY_PROTOCOL=SASL_SSL',
      'KAFKA_MECHANISMS=PLAIN',
      'KAFKA_USERNAME=your-api-key',
      'KAFKA_PASSWORD=your-api-secret'
    );
  }

  envLines.push(`KAFKA_LOGGER_APP_CODE=${appCode}`);

  if (envVal !== 'AUTO') {
    envLines.push(`KAFKA_LOGGER_ENVIRONMENT=${envVal}`);
  }

  if (filterMode === 'consumer') {
    envLines.push(
      'KAFKA_FILTER_MODE=consumer',
      '# Optional: override sync topic (defaults to kafka.filter-rules)',
      '# KAFKA_FILTER_SYNC_TOPIC=kafka.filter-rules'
    );
  }

  const installCmd =
    envVal !== 'AUTO'
      ? `php artisan kafka-logger:install --app-code=${appCode} --env=${envVal}`
      : `php artisan kafka-logger:install --app-code=${appCode}`;

  const filamentLines = [
    'use Mimon\\KafkaFilter\\Filament\\KafkaFilterPlugin;',
    '',
    filterMode === 'consumer'
      ? '// In AppPanelProvider.php (read-only consumer viewer)'
      : '// In AppPanelProvider.php (standalone full CRUD)',
    '->plugins([',
    filterMode === 'consumer'
      ? '    KafkaFilterPlugin::make()->readOnly(),'
      : '    KafkaFilterPlugin::make(),',
    '])',
  ];

  const supervisorLines = [
    `[program:${appCode.toLowerCase()}-kafka-filter-sync]`,
    'process_name=%(program_name)s',
    'command=php /var/www/html/your-app/artisan kafka-filter:consume',
    'autostart=true',
    'autorestart=true',
    'user=www-data',
    'redirect_stderr=true',
    'stdout_logfile=/var/www/html/your-app/storage/logs/kafka-filter-sync.log',
    'stopwaitsecs=15',
  ];

  return {
    env: envLines.join('\n'),
    'install-cmd': installCmd,
    'filament-plugin': filamentLines.join('\n'),
    supervisor: supervisorLines.join('\n'),
    'group-id': `${appCode}.kafka-filter-sync`,
    'app-code': appCode,
  };
}
