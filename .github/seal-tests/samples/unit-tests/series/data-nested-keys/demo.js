QUnit.test(
    'Nested keys should not allow prototype pollution',
    function (assert) {
        var chart = Highcharts.chart('container', {
                series: [
                    {
                        keys: [
                            '__proto__.polluted',
                            'constructor.prototype.alsoPolluted',
                            'y'
                        ],
                        data: [['yes', 'yes', 1]]
                    }
                ]
            }),
            point = chart.series[0].points[0];

        assert.strictEqual(
            {}.polluted,
            undefined,
            'Object.prototype should not be polluted through __proto__'
        );

        assert.strictEqual(
            {}.alsoPolluted,
            undefined,
            'Object.prototype should not be polluted through constructor'
        );

        assert.strictEqual(point.y, 1, 'Remaining keys should still apply');
    }
);

QUnit.test(
    'Nested keys in CSV seriesMapping should not allow prototype pollution',
    function (assert) {
        var data =
                'Name,Value,Polluted,AlsoPolluted\n' +
                'Bob,1,yes,yes\n',
            chart,
            point;

        try {
            chart = Highcharts.chart('container', {
                data: {
                    csv: data,
                    seriesMapping: [
                        {
                            '__proto__.csvPolluted': 2,
                            'constructor.prototype.csvAlsoPolluted': 3
                        }
                    ]
                },
                series: [
                    {
                        type: 'pie'
                    }
                ]
            });
            point = chart.series[0].points[0];

            assert.strictEqual(
                {}.csvPolluted,
                undefined,
                'Object.prototype should not be polluted through __proto__ ' +
                    'in data module column mapping'
            );

            assert.strictEqual(
                {}.csvAlsoPolluted,
                undefined,
                'Object.prototype should not be polluted through ' +
                    'constructor in data module column mapping'
            );

            assert.ok(
                point.name === 'Bob' && point.y === 1,
                'Remaining columns should still apply'
            );
        } finally {
            delete Object.prototype.csvPolluted;
            delete Object.prototype.csvAlsoPolluted;
        }
    }
);

QUnit.test(
    'Nested keys in maps should not allow prototype pollution',
    function (assert) {
        var chart,
            point;

        try {
            chart = Highcharts.mapChart('container', {
                series: [
                    {
                        mapData: [
                            {
                                name: 'Bob',
                                path: 'M0,0L10,0L10,10z'
                            }
                        ],
                        joinBy: 'name',
                        keys: [
                            'name',
                            'value',
                            '__proto__.mapPolluted',
                            'constructor.prototype.mapAlsoPolluted'
                        ],
                        data: [['Bob', 2, 'yes', 'yes']]
                    }
                ]
            });
            point = chart.series[0].points[0];

            assert.strictEqual(
                {}.mapPolluted,
                undefined,
                'Object.prototype should not be polluted through __proto__ ' +
                    'in map series keys'
            );

            assert.strictEqual(
                {}.mapAlsoPolluted,
                undefined,
                'Object.prototype should not be polluted through ' +
                    'constructor in map series keys'
            );

            assert.ok(
                point.name === 'Bob' && point.value === 2,
                'Remaining keys should still apply'
            );
        } finally {
            delete Object.prototype.mapPolluted;
            delete Object.prototype.mapAlsoPolluted;
        }
    }
);
