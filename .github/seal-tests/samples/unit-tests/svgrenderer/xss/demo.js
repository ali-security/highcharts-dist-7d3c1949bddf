QUnit.test('Script injection through xlink:href in AST options', assert => {
    const chart = Highcharts.chart('container', {

        chart: {
            styledMode: true
        },

        title: {
            text: '<a xlink:href="javascript:document.body.innerText=' +
                '\'Compromised :/\'">Click me</a>'
        },

        defs: {
            xss: {
                tagName: 'script',
                href: 'https://code.example.com',
                onerror:
                    'javascript:console.log(\'XSS\')' // eslint-disable-line
            }
        }
    });

    assert.strictEqual(
        chart.container.querySelector('script'),
        null,
        'No script tag should be allowed in the definitions'
    );

    const svg = chart.getSVG();
    assert.strictEqual(
        svg.indexOf('xlink:href="javascript:'),
        -1,
        'Links with javascript: should not be allowed in the exported SVG'
    );

    const hasJavaScriptXlink = container => [].some.call(
        container.querySelectorAll('a'),
        a => /^\s*javascript:/i.test(a.getAttribute('xlink:href') || '')
    );

    assert.notOk(
        hasJavaScriptXlink(chart.container),
        'Links with javascript: in xlink:href should not be rendered'
    );

    // HTML text, the markup filter is the same with or without useHTML
    chart.title.update({
        useHTML: true
    });
    assert.notOk(
        hasJavaScriptXlink(chart.container),
        'Links with javascript: in xlink:href should not be rendered with ' +
        'useHTML'
    );

    // AST nodes given as a tree rather than as markup
    const g = chart.renderer.g().add();
    new Highcharts.AST([{
        tagName: 'a',
        attributes: {
            'xlink:href': 'javascript:console.log(\'XSS\')' // eslint-disable-line
        },
        textContent: 'Click me'
    }]).addToDOM(g.element);
    assert.notOk(
        hasJavaScriptXlink(g.element),
        'Links with javascript: in xlink:href should be filtered from AST ' +
        'nodes'
    );

    // Allowed references should still pass through the filter
    chart.title.update({
        useHTML: false,
        text: '<a xlink:href="https://www.example.com">Click me</a>'
    });
    assert.notStrictEqual(
        chart.getSVG().indexOf('xlink:href="https://www.example.com"'),
        -1,
        'Links with allowed references in xlink:href should be exported'
    );
});
