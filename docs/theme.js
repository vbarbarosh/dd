// The light or the dark theme of every page, and the button that switches it,
// the last one of the header. Loaded in the head, before the styles: the theme
// is set before the page shows
(function () {
    document.documentElement.dataset.theme = theme_read();
    document.addEventListener('DOMContentLoaded', refresh_theme_button);

    // Heard on the document: the button works as soon as it shows, however long
    // the page's other scripts take to come
    document.addEventListener('click', function (event) {
        if (event.target.closest('#theme_button')) {
            theme_write((document.documentElement.dataset.theme === 'dark') ? 'light' : 'dark');
            refresh_theme_button();
        }
    });

    function refresh_theme_button() {
        const theme_button = document.querySelector('#theme_button');
        const label = (document.documentElement.dataset.theme === 'dark') ? 'Dark theme. Switch to light theme.' : 'Light theme. Switch to dark theme.';
        theme_button.title = label;
        theme_button.setAttribute('aria-label', label);
    }

    // Storage access may throw: privacy modes, opaque origins
    function theme_read() {
        try {
            const theme = localStorage.getItem('theme');
            if ((theme === 'light') || (theme === 'dark')) {
                return theme;
            }
        }
        catch (error) {
            console.warn(error);
        }
        return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function theme_write(theme) {
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem('theme', theme);
        }
        catch (error) {
            console.warn(error);
        }
    }
})();
