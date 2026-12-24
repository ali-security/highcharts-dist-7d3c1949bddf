QUnit.module('Breadcrumbs XSS', function () {

    QUnit.test(
        'Breadcrumbs style should not become event handlers',
        function (assert) {
            const chart = Highcharts.chart('container', {
                chart: {
                    animation: false
                },
                drilldown: {
                    animation: false,
                    breadcrumbs: {
                        showFullPath: true,
                        style: {
                            onmouseover: 'window.breadcrumbsPwned = true',
                            fontWeight: 'bold'
                        }
                    },
                    series: [{
                        id: 'fruits',
                        data: [['Apples', 1], ['Pears', 2]]
                    }]
                },
                series: [{
                    type: 'column',
                    data: [{
                        name: 'Fruits',
                        y: 3,
                        drilldown: 'fruits'
                    }]
                }]
            });

            chart.series[0].points[0].doDrilldown();

            const button = document.querySelector(
                '.highcharts-breadcrumbs-button'
            );

            assert.ok(
                button,
                'The breadcrumbs button should be rendered'
            );

            assert.strictEqual(
                button.getAttribute('onmouseover'),
                null,
                'The `onmouseover` key should not be set as an attribute'
            );

            assert.notOk(
                button.onmouseover,
                'The `onmouseover` key should not become a live event handler'
            );

            // The option is documented as CSS, so applying it with `css`
            // rather than `attr` also makes text properties take effect.
            assert.strictEqual(
                window.getComputedStyle(
                    button.querySelector('text')
                ).fontWeight,
                '700',
                'CSS properties in the style option should be applied'
            );
        }
    );

    /**
     * Render a traversable tree series with malicious breadcrumbs style and
     * traverse one level down, so that the breadcrumbs buttons are rendered.
     *
     * @param {string} type
     * The series type, `treemap` or `sunburst`.
     *
     * @return {Highcharts.Chart}
     * The chart.
     */
    function traverseTreeWithMaliciousStyle(type) {
        const chart = Highcharts.chart('container', {
            chart: {
                animation: false
            },
            series: [{
                type: type,
                animation: false,
                allowTraversingTree: true,
                breadcrumbs: {
                    showFullPath: true,
                    style: {
                        onmouseover: 'window.breadcrumbsPwned = true',
                        onclick: 'window.breadcrumbsPwned = true',
                        fontWeight: 'bold'
                    }
                },
                data: [{
                    id: '1',
                    name: 'Fruits'
                }, {
                    id: '2',
                    name: 'Vegetables',
                    value: 6
                }, {
                    id: '1_1',
                    parent: '1',
                    name: 'Citrus',
                    value: 2
                }, {
                    id: '1_2',
                    parent: '1',
                    name: 'Tropical',
                    value: 5
                }]
            }]
        });

        chart.series[0].setRootNode('1');

        return chart;
    }

    ['treemap', 'sunburst'].forEach(function (type) {
        QUnit.test(
            'Breadcrumbs style should not become event handlers in ' + type,
            function (assert) {
                const chart = traverseTreeWithMaliciousStyle(type),
                    button = chart.container.querySelector(
                        '.highcharts-breadcrumbs-button'
                    );

                assert.ok(
                    button,
                    'The breadcrumbs button should be rendered'
                );

                assert.strictEqual(
                    button.getAttribute('onmouseover'),
                    null,
                    'The `onmouseover` key should not be set as an attribute'
                );

                assert.strictEqual(
                    button.getAttribute('onclick'),
                    null,
                    'The `onclick` key should not be set as an attribute'
                );

                assert.notOk(
                    button.onmouseover || button.onclick,
                    'Style keys should not become live event handlers'
                );

                assert.strictEqual(
                    window.getComputedStyle(
                        button.querySelector('text')
                    ).fontWeight,
                    '700',
                    'CSS properties in the style option should be applied'
                );
            }
        );
    });
});
