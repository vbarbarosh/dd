function render_config(mode)
{
    // noinspection EqualityComparisonWithCoercionJS
    const is_development = (mode == 'development');

    return {
        mode,
        entry: './src/dd.js',
        devtool: false,
        output: {
            filename: is_development ? 'dd.js' : 'dd.min.js',
            library: 'dd',
        },
        module: {
            rules: [
                {
                    test: /\.m?js$/,
                    exclude: /(node_modules|bower_components)/,
                    use: {
                        loader: 'babel-loader',
                        options: {
                            // The library loops over arrays only: for...of
                            // becomes a plain loop, without a Symbol, which IE lacks
                            assumptions: {iterableIsArray: true},
                            presets: ['@babel/preset-env'],
                        },
                    },
                },
            ],
        },
    };
}

// noinspection WebpackConfigHighlighting
module.exports = [
    render_config('development'),
    render_config('production'),
];
