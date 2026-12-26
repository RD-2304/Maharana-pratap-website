function safeStorageGet(key, storageName = 'localStorage') {
    try {
        return window[storageName].getItem(key);
    } catch (error) {
        return null;
    }
}

function safeStorageSet(key, value, storageName = 'localStorage') {
    try {
        window[storageName].setItem(key, value);
    } catch (error) {
        // Storage can be unavailable on some mobile/private browsers.
    }
}

function windowNameHasFlag(flag) {
    return typeof window.name === 'string' && window.name.split('|').includes(flag);
}

function windowNameSetFlag(flag) {
    if (windowNameHasFlag(flag)) return;
    window.name = window.name ? `${window.name}|${flag}` : flag;
}

function mediaMatches(query) {
    return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

function isAllowedAiImageSource(source) {
    if (/^data:image\/(?:jpeg|png|webp);base64,/.test(source)) return true;
    if (/^(?:maharana-images\.jpg|maharana-3038293\.jpg|chetak\.jpg|haldighati-yuddh\.jpg|fort\.jpg|copy%20statue\.jpg|hero-front-image\.webp|hh\.jpg)$/.test(source)) return true;

    try {
        return ['https://thumb.wikimedia.org', 'https://upload.wikimedia.org'].includes(new URL(source).origin);
    } catch (error) {
        return false;
    }
}

function isAllowedCommonsSourcePage(source) {
    try {
        const url = new URL(source);
        return url.origin === 'https://commons.wikimedia.org' && url.pathname.startsWith('/wiki/File:');
    } catch (error) {
        return false;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    if (!document.getElementById('ai-launcher')) {
        const assistantFonts = document.createElement('link');
        assistantFonts.rel = 'stylesheet';
        assistantFonts.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap';
        document.head.appendChild(assistantFonts);

        const materialIcons = document.createElement('link');
        materialIcons.rel = 'stylesheet';
        materialIcons.href = 'https://fonts.googleapis.com/icon?family=Material+Icons';
        document.head.appendChild(materialIcons);

        document.body.insertAdjacentHTML('beforeend', `
            <button type="button" id="ai-launcher" class="ai-launcher" aria-controls="ai-assistant" aria-expanded="false" aria-label="Open AI assistant" title="Open AI assistant">
                <svg class="ai-launcher-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                    <path d="M16 3.5 19.3 12.7 28.5 16l-9.2 3.3L16 28.5l-3.3-9.2L3.5 16l9.2-3.3L16 3.5Z" fill="currentColor"/>
                    <path d="m25.5 3 .9 2.6L29 6.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z" fill="currentColor" opacity=".65"/>
                </svg>
            </button>
            <section class="ai-tool-shell" aria-labelledby="ai-assistant-title" aria-hidden="true">
                <section id="ai-assistant" class="ai-assistant">
                <button type="button" class="ai-resize-handle" role="slider" aria-label="Resize AI assistant" aria-orientation="vertical" aria-valuemin="48" aria-valuemax="94" aria-valuenow="74" aria-valuetext="74% of screen height" title="Drag or use arrow keys to resize">
                    <span aria-hidden="true"></span>
                </button>
                    <div class="ai-assistant-header">
                    <div class="ai-brand">
                        <div class="ai-brand-heading">
                            <span class="ai-brand-mark" aria-hidden="true">
                                <svg class="ai-brand-logo" viewBox="0 0 32 32" fill="none">
                                    <path d="M16 3.5 19.3 12.7 28.5 16l-9.2 3.3L16 28.5l-3.3-9.2L3.5 16l9.2-3.3L16 3.5Z" fill="currentColor"/>
                                    <path d="m25.5 3 .9 2.6L29 6.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z" fill="currentColor" opacity=".65"/>
                                </svg>
                            </span>
                            <div class="ai-brand-copy">
                                <span class="section-kicker">AI assistant</span>
                                <h2 id="ai-assistant-title"><span class="ai-title-desktop">Synergy AI</span><span class="ai-title-mobile">Synergy AI</span></h2>
                            </div>
                        </div>
                        </div>
                        <button type="button" id="ai-close-button" class="ai-close-button" aria-label="Close AI assistant" title="Close AI assistant"><span class="material-icons" aria-hidden="true">close</span></button>
                    </div>
                    <div class="ai-chat-toolbar-mobile">
                        <div class="ai-status" aria-label="Assistant status"><span></span>Beta version</div>
                        <button type="button" id="ai-history-toggle" class="ai-history-toggle" aria-label="Open chat history" title="Chat history" aria-expanded="false" aria-controls="ai-history-panel"><span class="material-icons" aria-hidden="true">history</span><span>History</span></button>
                        <button type="button" id="ai-new-chat-button" class="ai-new-chat-button" aria-label="New Chat" title="New chat"><span class="material-icons ai-new-chat-icon-desktop" aria-hidden="true">edit</span><span class="material-icons ai-new-chat-icon-mobile" aria-hidden="true">edit</span><span class="ai-new-chat-label">New Chat</span></button>
                    </div>
                    <aside id="ai-history-panel" class="ai-history-panel" aria-label="Chat history" hidden>
                        <div class="ai-history-header">
                            <div><h3>Chat history</h3><p>Saved on this device</p></div>
                            <button type="button" id="ai-history-close" class="ai-history-close" aria-label="Close chat history" title="Close history"><span class="material-icons" aria-hidden="true">close</span></button>
                        </div>
                        <div id="ai-history-list" class="ai-history-list" aria-label="Saved conversations"></div>
                    </aside>
                    <div class="ai-disclaimer">
                        <p class="scroll-text"><strong>⚠️ Disclaimer: </strong> Ai under Beta version. So it may provide false and incomplete Responses. Please verify important information independently.</p>
                    </div>
                    <div class="ai-chat-window" id="ai-chat-window" aria-live="polite">
                        <div class="ai-message ai-message-bot"></div>
                    </div>
                    <div class="ai-prompts-heading">
                        <span>Start with a topic</span>
                        <span class="ai-prompts-hint">Curated questions</span>
                    </div>
                    <div class="ai-prompts" aria-label="Suggested questions">
                        <button type="button" class="ai-prompt" data-question="Who was Maharana Pratap?">Who was Maharana Pratap?</button>
                        <button type="button" class="ai-prompt" data-question="What happened in the Battle of Haldighati?">Battle of Haldighati</button>
                        <button type="button" class="ai-prompt" data-question="Tell me about Chetak and the escape after Haldighati.">Chetak &amp; Escape</button>
                        <button type="button" class="ai-prompt" data-question="What was Maharana Pratap's strategy after Haldighati?">Guerrilla Strategy</button>
                        <button type="button" class="ai-prompt" data-question="Explain Maharana Pratap's hill fortress at Chavand / Aravalli base.">Chavand &amp; Aravalli</button>
                        <button type="button" class="ai-prompt" data-question="Who was Rawat Jhala in the Haldighati tradition?">Rawat Jhala</button>
                        <button type="button" class="ai-prompt" data-question="Tell me about Ajabde Bai Punwar and Maharana Pratap's family.">Family</button>
                        <button type="button" class="ai-prompt" data-question="Why did Maharana Pratap refuse to submit to Akbar?">Refusal to Akbar</button>
                        <button type="button" class="ai-prompt" data-question="How did Bhamashah and the Bhil allies help Maharana Pratap?">Bhamashah &amp; Allies</button>
                        <button type="button" class="ai-prompt" data-question="How did Maharana Pratap die and what happened after?">Death &amp; Aftermath</button>
                        <button type="button" class="ai-prompt" data-question="What is Maharana Pratap's legacy and why is Maharana Pratap Jayanti celebrated?">Legacy &amp; Jayanti</button>
                        <button type="button" class="ai-prompt" data-question="Give me a timeline of Maharana Pratap's key life events and dates.">Timeline</button>
                    </div>
                    <form id="ai-question-form" class="ai-question-form" novalidate>
                        <label class="sr-only" for="ai-question-input">Ask Synergy AI</label>
                        <input type="file" id="ai-image-input" accept="image/*" multiple hidden>
                        <div id="ai-attachment-preview" class="ai-attachment-preview" hidden></div>
                        <p id="ai-attachment-status" class="ai-attachment-status" role="status" aria-live="polite"></p>
                        <div class="ai-input-wrapper">
                            <button type="button" id="ai-add-chat-button" class="search-icon-btn ai-add-chat-button" title="More AI tools" aria-label="Open AI tools" aria-expanded="false" aria-controls="ai-tools-menu"><span class="material-icons" aria-hidden="true">add</span></button>
                            <div id="ai-tools-menu" class="ai-tools-menu" role="group" aria-label="AI tools" hidden>
                                <button type="button" class="ai-tools-menu-item" data-ai-action="images"><span class="material-icons" aria-hidden="true">image</span><span>Upload images</span></button>
                                <button type="button" class="ai-tools-menu-item" data-ai-action="files"><span class="material-icons" aria-hidden="true">attach_file</span><span>Upload files</span></button>
                                <button type="button" class="ai-tools-menu-item" data-ai-action="camera"><span class="material-icons" aria-hidden="true">photo_camera</span><span>Take photo</span></button>
                                <button type="button" id="ai-advanced-mode-btn" class="ai-tools-menu-item ai-advanced-mode-btn" aria-label="Think harder" aria-pressed="false"><span class="material-icons" aria-hidden="true">psychology</span><span>Think harder</span><span class="material-icons ai-tools-menu-check" aria-hidden="true"></span></button>
                                <p class="ai-tools-menu-note">Add up to 4 images. Uploaded image contents cannot be analyzed yet.</p>
                            </div>
                            <input type="text" id="ai-question-input" name="q" placeholder="Ask Anything" autocomplete="off">
                            <div class="ai-input-icons">
                                <button type="button" id="ai-new-chat-inline-button" class="ai-new-chat-inline-button" aria-label="Start a new chat" title="New chat"><span class="material-icons" aria-hidden="true">edit</span><span>New chat</span></button>
                                <button type="button" id="voice-search-btn" class="search-icon-btn" title="Voice search"><span class="material-icons">mic</span></button>
                            </div>
                        </div>
                    </form>
                </section>
            </section>
        `);
    }

    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    const applyTheme = (theme) => {
        body.setAttribute('data-theme', theme);

        if (!themeToggle) return;

        const isDark = theme === 'dark';
        themeToggle.setAttribute('aria-pressed', String(isDark));
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        const icon = themeToggle.querySelector('.theme-toggle-icon');
        const label = themeToggle.querySelector('.theme-toggle-label');

        if (icon) {
            icon.textContent = isDark ? '🌙' : '☀️';
        }

        if (label) {
            label.textContent = isDark ? 'Dark' : 'Theme';
        }
    };

    const preferredTheme = safeStorageGet('siteTheme');
    const initialTheme = preferredTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(initialTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(nextTheme);
            safeStorageSet('siteTheme', nextTheme);
        });
    }

    const developerSections = document.querySelectorAll('.developer-section');
    developerSections.forEach(section => {
        const toggle = section.querySelector('.dev-name');
        const bio = section.querySelector('.dev-bio');

        if (!toggle || !bio) return;

        toggle.classList.add('dev-toggle');
        toggle.setAttribute('role', 'button');
        toggle.setAttribute('tabindex', '0');
        toggle.setAttribute('aria-expanded', 'false');
        bio.hidden = true;
        section.classList.remove('is-open');

        let lastPointerActivation = 0;

        const scrollDeveloperBioIntoView = () => {
            const needsScrollHelp = mediaMatches('(max-width: 760px), (hover: none), (pointer: coarse)');

            if (!needsScrollHelp) return;

            window.requestAnimationFrame(() => {
                bio.scrollIntoView({
                    behavior: mediaMatches('(prefers-reduced-motion: reduce)') ? 'auto' : 'smooth',
                    block: 'nearest',
                    inline: 'nearest'
                });
            });
        };

        const toggleDeveloperBio = () => {
            const isOpening = bio.hidden;
            bio.hidden = !isOpening;
            toggle.setAttribute('aria-expanded', isOpening ? 'true' : 'false');
            section.classList.toggle('is-open', isOpening);

            if (isOpening) {
                scrollDeveloperBioIntoView();
            }
        };

        const activateDeveloperBio = event => {
            if (event) {
                event.preventDefault();
            }

            toggleDeveloperBio();
        };

        toggle.addEventListener('pointerup', event => {
            if (event.pointerType === 'mouse' && event.button !== 0) return;

            lastPointerActivation = Date.now();
            activateDeveloperBio(event);
        });

        toggle.addEventListener('click', event => {
            if (Date.now() - lastPointerActivation < 500) {
                event.preventDefault();
                return;
            }

            activateDeveloperBio(event);
        });
        toggle.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                activateDeveloperBio(event);
            }
        });
    });

    // Background music
    const audio = document.createElement('audio');
    const audioButton = document.createElement('button');
    const savedMuted = safeStorageGet('backgroundMusicMuted') === 'true';
    let unlockHandlersAdded = false;

    audio.src = 'shoorveer mp.mp3';
    audio.loop = true;
    audio.volume = 0.45;
    audio.muted = savedMuted;
    audio.preload = 'auto';

    audioButton.type = 'button';
    audioButton.className = 'site-audio-toggle';
    document.body.appendChild(audio);
    document.body.appendChild(audioButton);

    const iconPlay = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg>';
    const iconSound = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"></path><path d="M16 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 6a8 8 0 0 1 0 12"></path></svg>';
    const iconMuted = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"></path><path d="M17 9l4 4"></path><path d="M21 9l-4 4"></path></svg>';

    const updateAudioButton = () => {
        audioButton.classList.toggle('is-muted', audio.muted);
        audioButton.classList.toggle('is-waiting', audio.paused && !audio.muted);

        if (audio.paused && !audio.muted) {
            audioButton.innerHTML = iconPlay;
            audioButton.setAttribute('aria-label', 'Play background music');
            audioButton.title = 'Play music';
        } else if (audio.muted) {
            audioButton.innerHTML = iconMuted;
            audioButton.setAttribute('aria-label', 'Unmute background music');
            audioButton.title = 'Unmute music';
        } else {
            audioButton.innerHTML = iconSound;
            audioButton.setAttribute('aria-label', 'Mute background music');
            audioButton.title = 'Mute music';
        }
    };

    const startMusic = () => {
        audio.play()
            .then(updateAudioButton)
            .catch(() => {
                updateAudioButton();
                addUnlockHandlers();
            });
    };

    const unlockMusic = () => {
        document.removeEventListener('click', unlockMusic);
        document.removeEventListener('keydown', unlockMusic);
        document.removeEventListener('touchstart', unlockMusic);
        unlockHandlersAdded = false;
        startMusic();
    };

    const addUnlockHandlers = () => {
        if (unlockHandlersAdded) return;
        unlockHandlersAdded = true;
        document.addEventListener('click', unlockMusic, { once: true });
        document.addEventListener('keydown', unlockMusic, { once: true });
        document.addEventListener('touchstart', unlockMusic, { once: true, passive: true });
    };

    audioButton.addEventListener('click', () => {
        if (audio.paused) {
            audio.muted = false;
            safeStorageSet('backgroundMusicMuted', 'false');
            startMusic();
            return;
        }

        audio.muted = !audio.muted;
        safeStorageSet('backgroundMusicMuted', audio.muted ? 'true' : 'false');
        updateAudioButton();
    });

    updateAudioButton();
    startMusic();

    // Wikipedia search functionality
    const wikiSearchForm = document.getElementById('wiki-search-form');
    const wikiSearchInput = document.getElementById('wiki-search-input');
    const wikiResultsContainer = document.getElementById('wiki-results-container');

    const showWikipediaStatus = (className, message) => {
        if (!wikiResultsContainer) return;

        const status = document.createElement('div');
        status.className = className;
        status.textContent = message;
        wikiResultsContainer.replaceChildren(status);
        wikiResultsContainer.classList.remove('hidden');
    };

    const blockedWikiWords = [
        'sex', 'sexual', 'porn', 'xxx', 'nude', 'naked', 'erotic', 'nsfw','sextape','sex tape',
        'fuck', 'shit', 'bitch', 'asshole', 'dick', 'cock', 'pussy',
        'blowjob', 'cum', 'slut', 'whore', 'rape', 'incest', 'fetish',
        'shemale', 'dong', 'horny', 'anal', 'masturbation', 'vagina',
        'penis', 'intercourse', 'pornography', 'sex toy', 'oral sex', 'oral','porn','bluesexfimls','pornography','pornhub','sex video','sex tape','sex scandal','pronography','prono','porono','pornographic','pornstar','pornstars','pornography','pornographic','pornography','porno','sextape(song)', 'sextape(disambiguation)','sexually explicit','sexually transmitted disease','sexually transmitted infection','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections','sexually transmitted diseases','sexually transmitted infections',
    ];

    const containsBlockedWikiSearch = (text) => {
        const cleaned = String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
        return blockedWikiWords.some(word => {
            const safeWord = String(word).trim().toLowerCase();
            if (!safeWord) return false;
            const pattern = new RegExp(`\\b${safeWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
            return pattern.test(cleaned);
        });
    };
    
    if (wikiSearchForm && wikiSearchInput && wikiResultsContainer) {
        let searchTimeout;
        const searchPrompts = [
            'Search on Wikipedia...',
            'Try Maharana Pratap...',
            'Explore Rajput history...'
        ];
        let promptIndex = 0;
        let promptCharacter = 0;
        let promptDeleting = false;
        let promptTimer;

        const animateSearchPlaceholder = () => {
            if (mediaMatches('(prefers-reduced-motion: reduce)') || wikiSearchInput.value) {
                wikiSearchInput.placeholder = searchPrompts[0];
                return;
            }

            const prompt = searchPrompts[promptIndex];
            wikiSearchInput.placeholder = prompt.slice(0, promptCharacter);

            if (!promptDeleting && promptCharacter < prompt.length) {
                promptCharacter += 1;
                promptTimer = setTimeout(animateSearchPlaceholder, 75);
                return;
            }

            if (!promptDeleting) {
                promptDeleting = true;
                promptTimer = setTimeout(animateSearchPlaceholder, 1400);
                return;
            }

            if (promptCharacter > 0) {
                promptCharacter -= 1;
                promptTimer = setTimeout(animateSearchPlaceholder, 35);
                return;
            }

            promptDeleting = false;
            promptIndex = (promptIndex + 1) % searchPrompts.length;
            promptTimer = setTimeout(animateSearchPlaceholder, 250);
        };

        animateSearchPlaceholder();
        
        // Real-time search as user types
        wikiSearchInput.addEventListener('input', function(e) {
            clearTimeout(searchTimeout);
            clearTimeout(promptTimer);
            const query = e.target.value.trim();
            
            if (query.length > 2) {
                if (containsBlockedWikiSearch(query)) {
                    showWikipediaStatus('wiki-error', 'This search contains blocked sexual or offensive language. Please try a different query.');
                    return;
                }

                showWikipediaStatus('wiki-loading', 'Searching Wikipedia...');
                
                searchTimeout = setTimeout(() => {
                    searchWikipedia(query);
                }, 300);
            } else {
                wikiResultsContainer.classList.add('hidden');
                if (query.length === 0) {
                    promptCharacter = 0;
                    promptDeleting = false;
                    animateSearchPlaceholder();
                }
            }
        });
        
        // Form submission
        wikiSearchForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const query = wikiSearchInput.value.trim();
            if (query.length === 0) {
                return;
            }

            if (containsBlockedWikiSearch(query)) {
                showWikipediaStatus('wiki-error', 'This search contains blocked sexual or offensive language. Please try a different query.');
                return;
            }

            searchWikipedia(query);
        });
        
        // Close results when clicking outside
        document.addEventListener('click', function(e) {
            if (!wikiSearchForm.contains(e.target) && !wikiResultsContainer.contains(e.target)) {
                wikiResultsContainer.classList.add('hidden');
            }
        });
    }

    function searchWikipedia(query) {
        if (!wikiResultsContainer) return;
        
        fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Wikipedia search request failed.');
                }

                return response.json();
            })
            .then(data => {
                if (data.query && data.query.search && data.query.search.length > 0) {
                    const results = document.createDocumentFragment();

                    data.query.search.forEach(result => {
                        const item = document.createElement('a');
                        const title = document.createElement('div');
                        const excerpt = document.createElement('div');

                        item.className = 'wiki-result-item';
                        item.href = `https://en.wikipedia.org/wiki/${encodeURIComponent(result.title.replace(/ /g, '_'))}`;
                        item.target = '_blank';
                        item.rel = 'noopener noreferrer';
                        item.setAttribute('aria-label', `Read Wikipedia summary for ${result.title}`);

                        title.className = 'wiki-result-title';
                        title.textContent = result.title;

                        excerpt.className = 'wiki-result-excerpt';
                        excerpt.textContent = `${String(result.snippet).replace(/<[^>]*>/g, '')}...`;
                        item.appendChild(title);
                        item.appendChild(excerpt);
                        item.appendChild(excerpt);
                        results.appendChild(item);
                    });

                    wikiResultsContainer.replaceChildren(results);
                } else {
                    showWikipediaStatus('wiki-no-results', 'No results found.');
                }
            })
            .catch(() => {
                showWikipediaStatus('wiki-error', 'Error fetching results. Please try again.');
            });
    }

    function showWikipediaArticle(title) {
        if (!wikiResultsContainer) return;

        showWikipediaStatus('wiki-loading', 'Loading Wikipedia summary...');

        const articleUrl = new URL('https://en.wikipedia.org/w/api.php');
        articleUrl.searchParams.set('action', 'query');
        articleUrl.searchParams.set('prop', 'extracts');
        articleUrl.searchParams.set('exintro', '1');
        articleUrl.searchParams.set('explaintext', '1');
        articleUrl.searchParams.set('redirects', '1');
        articleUrl.searchParams.set('titles', title);
        articleUrl.searchParams.set('format', 'json');
        articleUrl.searchParams.set('origin', '*');

        fetch(articleUrl.toString(), { credentials: 'omit' })
            .then(response => {
                if (!response.ok) throw new Error('Wikipedia article request failed.');
                return response.json();
            })
            .then(data => {
                const pages = data && data.query && data.query.pages
                    ? Object.values(data.query.pages)
                    : [];
                const page = pages.find(item => item && item.extract);

                if (!page) {
                    showWikipediaStatus('wiki-no-results', 'No article summary found.');
                    return;
                }

                const article = document.createElement('article');
                article.className = 'wiki-article-preview';

                const heading = document.createElement('h3');
                heading.textContent = page.title || title;

                const summary = document.createElement('p');
                summary.textContent = page.extract;

                const note = document.createElement('p');
                note.className = 'wiki-article-source';
                note.textContent = 'Source: Wikipedia. This summary is shown inside the site.';

                article.append(heading, summary, note);
                wikiResultsContainer.replaceChildren(article);
            })
            .catch(() => {
                showWikipediaStatus('wiki-error', 'Error loading this Wikipedia article. Please try again.');
            });
    }

    const aiForm = document.getElementById('ai-question-form');
    const aiInput = document.getElementById('ai-question-input');
    const aiWindow = document.getElementById('ai-chat-window');
    const aiToolShell = document.querySelector('.ai-tool-shell');
    const aiLauncher = document.getElementById('ai-launcher');
    const aiCloseButton = document.getElementById('ai-close-button');
    const aiPrompts = document.querySelectorAll('.ai-prompt');
    const aiNewChatButton = document.getElementById('ai-new-chat-button');
    const aiNewChatInlineButton = document.getElementById('ai-new-chat-inline-button');
    const aiHistoryToggle = document.getElementById('ai-history-toggle');
    const aiHistoryPanel = document.getElementById('ai-history-panel');
    const aiHistoryClose = document.getElementById('ai-history-close');
    const aiHistoryList = document.getElementById('ai-history-list');
    const aiAddChatButton = document.getElementById('ai-add-chat-button');
    const aiToolsMenu = document.getElementById('ai-tools-menu');
    const aiInputWrapper = aiForm && aiForm.querySelector('.ai-input-wrapper');
    const aiAdvancedModeButton = document.getElementById('ai-advanced-mode-btn');
    const aiImageInput = document.getElementById('ai-image-input');
    const aiAttachmentPreview = document.getElementById('ai-attachment-preview');
    const aiAttachmentStatus = document.getElementById('ai-attachment-status');

    if (aiForm && aiInput && aiWindow) {
        const pendingAiImages = [];
        const maxAiImages = 4;

        const updateAiAttachmentPreview = () => {
            if (!aiAttachmentPreview) return;
            aiAttachmentPreview.replaceChildren();
            aiAttachmentPreview.hidden = pendingAiImages.length === 0;

            pendingAiImages.forEach((image, index) => {
                const item = document.createElement('div');
                item.className = 'ai-attachment-item';

                const thumbnail = document.createElement('img');
                thumbnail.src = image.src;
                thumbnail.alt = image.name;

                const removeButton = document.createElement('button');
                removeButton.type = 'button';
                removeButton.className = 'ai-attachment-remove';
                removeButton.dataset.aiImageRemove = String(index);
                removeButton.setAttribute('aria-label', `Remove ${image.name}`);
                removeButton.textContent = '×';

                item.append(thumbnail, removeButton);
                aiAttachmentPreview.appendChild(item);
            });
        };

        const compressAiImage = async file => {
            const bitmap = await window.createImageBitmap(file);
            const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            const context = canvas.getContext('2d');
            if (!context) {
                bitmap.close();
                throw new Error('Could not prepare this image for chat.');
            }
            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close();
            return {
                name: file.name,
                src: canvas.toDataURL('image/jpeg', 0.72)
            };
        };

        if (aiAttachmentPreview) {
            aiAttachmentPreview.addEventListener('click', event => {
                const removeButton = event.target instanceof Element
                    ? event.target.closest('[data-ai-image-remove]')
                    : null;
                if (!removeButton) return;
                pendingAiImages.splice(Number(removeButton.dataset.aiImageRemove), 1);
                updateAiAttachmentPreview();
            });
        }

        if (aiImageInput) {
            aiImageInput.addEventListener('change', async () => {
                if (aiAttachmentStatus) aiAttachmentStatus.textContent = '';
                const selectedFiles = Array.from(aiImageInput.files || []);
                aiImageInput.value = '';
                const remainingSlots = maxAiImages - pendingAiImages.length;
                const filesToAdd = selectedFiles.slice(0, remainingSlots);
                const rejectedCount = selectedFiles.length - filesToAdd.length;

                for (const file of filesToAdd) {
                    if (!file.type.startsWith('image/')) {
                        if (aiAttachmentStatus) aiAttachmentStatus.textContent = `${file.name} is not an image.`;
                        continue;
                    }
                    if (file.size > 8 * 1024 * 1024) {
                        if (aiAttachmentStatus) aiAttachmentStatus.textContent = `${file.name} is larger than the 8 MB limit.`;
                        continue;
                    }

                    try {
                        pendingAiImages.push(await compressAiImage(file));
                        updateAiAttachmentPreview();
                    } catch (error) {
                        console.error('Unable to prepare AI image attachment', error);
                        if (aiAttachmentStatus) aiAttachmentStatus.textContent = `Could not load ${file.name}. Please try another image.`;
                    }
                }

                if (rejectedCount > 0 && aiAttachmentStatus) {
                    aiAttachmentStatus.textContent = `You can attach up to ${maxAiImages} images at a time.`;
                }
            });
        }

        const setAiToolsMenuOpen = isOpen => {
            if (!aiToolsMenu || !aiAddChatButton) return;

            aiToolsMenu.hidden = !isOpen;
            aiAddChatButton.setAttribute('aria-expanded', String(isOpen));
            aiAddChatButton.setAttribute('aria-label', isOpen ? 'Close AI tools' : 'Open AI tools');
            aiAddChatButton.title = isOpen ? 'Close AI tools' : 'More AI tools';
            const icon = aiAddChatButton.querySelector('.material-icons');
            if (icon) icon.textContent = isOpen ? 'close' : 'add';
        };

        if (aiAddChatButton) {
            aiAddChatButton.addEventListener('click', () => {
                setAiToolsMenuOpen(Boolean(aiToolsMenu && aiToolsMenu.hidden));
            });
        }

        if (aiToolsMenu) {
            aiToolsMenu.addEventListener('click', event => {
                const actionButton = event.target instanceof Element
                    ? event.target.closest('[data-ai-action]')
                    : null;
                if (!actionButton) return;

                setAiToolsMenuOpen(false);
                if (actionButton.dataset.aiAction === 'images' || actionButton.dataset.aiAction === 'camera') {
                    if (!aiImageInput) return;
                    if (actionButton.dataset.aiAction === 'camera') {
                        aiImageInput.removeAttribute('multiple');
                        aiImageInput.setAttribute('capture', 'environment');
                    } else {
                        aiImageInput.setAttribute('multiple', '');
                        aiImageInput.removeAttribute('capture');
                    }
                    aiImageInput.click();
                    return;
                }

                if (actionButton.dataset.aiAction === 'files') {
                    window.alert('Only image uploads are supported right now.');
                }
            });
        }

        document.addEventListener('pointerdown', event => {
            if (aiInputWrapper && !aiInputWrapper.contains(event.target)) {
                setAiToolsMenuOpen(false);
            }
        });

        const setAiHistoryOpen = isOpen => {
            if (!aiHistoryPanel || !aiHistoryToggle) return;
            aiHistoryPanel.hidden = !isOpen;
            aiHistoryToggle.setAttribute('aria-expanded', String(isOpen));
            aiHistoryToggle.setAttribute('aria-label', isOpen ? 'Close chat history' : 'Open chat history');
            aiHistoryToggle.classList.toggle('is-active', isOpen);
        };

        setAiHistoryOpen(false);

        const setAiDrawerOpen = (isOpen) => {
            if (!aiToolShell || !aiLauncher) return;

            aiToolShell.classList.toggle('is-open', isOpen);
            aiToolShell.setAttribute('aria-hidden', String(!isOpen));
            aiLauncher.setAttribute('aria-expanded', String(isOpen));
            document.body.classList.toggle('ai-drawer-open', isOpen);

            setAiHistoryOpen(false);
            if (isOpen) {
                window.setTimeout(() => aiInput.focus(), 260);
            } else {
                aiLauncher.focus();
            }
        };

        if (aiLauncher) {
            aiLauncher.addEventListener('click', () => {
                const isOpen = aiToolShell && aiToolShell.classList.contains('is-open');
                setAiDrawerOpen(!isOpen);
            });
        }

        if (aiCloseButton) {
            aiCloseButton.addEventListener('click', () => setAiDrawerOpen(false));
        }

        const aiResizeHandle = document.querySelector('.ai-resize-handle');
        if (aiResizeHandle && aiToolShell) {
            let resizePointerId = null;
            let resizeStartY = 0;
            let resizeStartHeight = 0;

            const setMobilePanelHeight = height => {
                const viewportHeight = window.innerHeight;
                const minHeight = viewportHeight * 0.48;
                const maxHeight = viewportHeight * 0.94;
                const boundedHeight = Math.round(Math.min(maxHeight, Math.max(minHeight, height)));

                const percentage = Math.round((boundedHeight / viewportHeight) * 100);
                aiToolShell.style.setProperty('--ai-mobile-height', `${percentage}dvh`);
                aiResizeHandle.setAttribute('aria-valuenow', String(percentage));
                aiResizeHandle.setAttribute('aria-valuetext', `${percentage}% of screen height`);
            };

            aiResizeHandle.addEventListener('pointerdown', event => {
                if (!mediaMatches('(max-width: 700px)')) return;

                event.preventDefault();
                resizePointerId = event.pointerId;
                resizeStartY = event.clientY;
                resizeStartHeight = aiToolShell.getBoundingClientRect().height;
                aiResizeHandle.setPointerCapture(event.pointerId);
            });

            aiResizeHandle.addEventListener('pointermove', event => {
                if (event.pointerId !== resizePointerId) return;
                setMobilePanelHeight(resizeStartHeight + resizeStartY - event.clientY);
            });

            const finishResize = event => {
                if (event.pointerId !== resizePointerId) return;
                resizePointerId = null;
                if (aiResizeHandle.hasPointerCapture(event.pointerId)) {
                    aiResizeHandle.releasePointerCapture(event.pointerId);
                }
            };

            aiResizeHandle.addEventListener('pointerup', finishResize);
            aiResizeHandle.addEventListener('pointercancel', finishResize);
            aiResizeHandle.addEventListener('keydown', event => {
                if (!mediaMatches('(max-width: 700px)')) return;

                const currentHeight = aiToolShell.getBoundingClientRect().height;
                const step = window.innerHeight * 0.05;
                if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    setMobilePanelHeight(currentHeight + step);
                } else if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setMobilePanelHeight(currentHeight - step);
                } else if (event.key === 'Home') {
                    event.preventDefault();
                    setMobilePanelHeight(window.innerHeight * 0.48);
                } else if (event.key === 'End') {
                    event.preventDefault();
                    setMobilePanelHeight(window.innerHeight * 0.94);
                }
            });
        }

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && aiToolsMenu && !aiToolsMenu.hidden) {
                setAiToolsMenuOpen(false);
                aiAddChatButton.focus();
                return;
            }

            if (event.key === 'Escape' && aiToolShell && aiToolShell.classList.contains('is-open')) {
                setAiDrawerOpen(false);
            }
        });

        let advancedModeEnabled = safeStorageGet('pratapAiAdvancedMode') === 'true';
        let aiRequestToken = 0;
        const aiHistoryStorageKey = 'pratapAiChatHistoryV1';
        const aiHistoryLimit = 40;
        let aiConversations = [];
        let currentConversationId = null;

        const loadAiConversations = () => {
            const storedHistory = safeStorageGet(aiHistoryStorageKey);
            if (!storedHistory) return [];

            try {
                const parsedHistory = JSON.parse(storedHistory);
                if (!Array.isArray(parsedHistory)) return [];

                return parsedHistory
                    .filter(conversation =>
                        conversation &&
                        typeof conversation.id === 'string' &&
                        typeof conversation.title === 'string' &&
                        Array.isArray(conversation.messages)
                    )
                    .map(conversation => {
                        const updatedAt = Number(conversation.updatedAt);
                        return {
                            id: conversation.id,
                            title: conversation.title,
                            updatedAt: Number.isFinite(updatedAt) && updatedAt >= 0 && updatedAt <= 8640000000000000
                                ? updatedAt
                                : Date.now(),
                            messages: conversation.messages
                                .filter(message =>
                                    message &&
                                    (message.role === 'user' || message.role === 'bot') &&
                                    typeof message.content === 'string'
                                )
                                .map(message => ({
                                    role: message.role,
                                    content: message.content,
                                    disclaimer: typeof message.disclaimer === 'string' ? message.disclaimer : '',
                                    resourceQuery: typeof message.resourceQuery === 'string' ? message.resourceQuery : '',
                                    images: Array.isArray(message.images)
                                        ? message.images.filter(image =>
                                            image &&
                                            typeof image.name === 'string' &&
                                            typeof image.src === 'string' &&
                                            isAllowedAiImageSource(image.src)
                                        )
                                        .map(image => ({
                                            ...image,
                                            sourceUrl: typeof image.sourceUrl === 'string' && isAllowedCommonsSourcePage(image.sourceUrl)
                                                ? image.sourceUrl
                                                : '',
                                            fullSrc: typeof image.fullSrc === 'string' && isAllowedAiImageSource(image.fullSrc)
                                                ? image.fullSrc
                                                : '',
                                            artist: typeof image.artist === 'string' ? image.artist : '',
                                            license: typeof image.license === 'string' ? image.license : '',
                                            sourceLabel: image.sourceLabel === 'From this website' ? image.sourceLabel : ''
                                        }))
                                        : []
                                }))
                        };
                    })
                    .filter(conversation => conversation.messages.length > 0)
                    .sort((first, second) => second.updatedAt - first.updatedAt)
                    .slice(0, aiHistoryLimit);
            } catch (error) {
                console.error('Unable to read AI chat history', error);
                return [];
            }
        };

        const saveAiConversations = () => {
            try {
                window.localStorage.setItem(aiHistoryStorageKey, JSON.stringify(aiConversations));
            } catch (error) {
                console.error('Unable to save AI chat history', error);
            }
        };

        const renderAiHistory = () => {
            if (!aiHistoryList) return;
            aiHistoryList.replaceChildren();

            if (aiConversations.length === 0) {
                const emptyState = document.createElement('p');
                emptyState.className = 'ai-history-empty';
                emptyState.textContent = 'Your conversations will appear here.';
                aiHistoryList.appendChild(emptyState);
                return;
            }

            aiConversations.forEach(conversation => {
                const item = document.createElement('div');
                item.className = 'ai-history-item';
                item.classList.toggle('is-current', conversation.id === currentConversationId);

                const openButton = document.createElement('button');
                openButton.type = 'button';
                openButton.className = 'ai-history-open';
                openButton.dataset.aiHistoryId = conversation.id;
                openButton.setAttribute('aria-current', String(conversation.id === currentConversationId));

                const title = document.createElement('span');
                title.className = 'ai-history-title';
                title.textContent = conversation.title;

                const date = document.createElement('span');
                date.className = 'ai-history-date';
                date.textContent = new Intl.DateTimeFormat(undefined, {
                    month: 'short',
                    day: 'numeric'
                }).format(conversation.updatedAt);
                openButton.append(title, date);

                const deleteButton = document.createElement('button');
                deleteButton.type = 'button';
                deleteButton.className = 'ai-history-delete';
                deleteButton.dataset.aiHistoryDelete = conversation.id;
                deleteButton.setAttribute('aria-label', `Delete conversation: ${conversation.title}`);
                deleteButton.title = 'Delete conversation';
                const deleteIcon = document.createElement('span');
                deleteIcon.className = 'material-icons';
                deleteIcon.setAttribute('aria-hidden', 'true');
                deleteIcon.textContent = 'delete_outline';
                deleteButton.appendChild(deleteIcon);

                item.append(openButton, deleteButton);
                aiHistoryList.appendChild(item);
            });
        };

        const persistAiMessage = (role, content, disclaimer = '', images = [], resourceQuery = '') => {
            const conversation = aiConversations.find(item => item.id === currentConversationId);
            if (!conversation) return;

            conversation.messages.push({ role, content, disclaimer, images, resourceQuery });
            conversation.updatedAt = Date.now();
            aiConversations.sort((first, second) => second.updatedAt - first.updatedAt);
            aiConversations = aiConversations.slice(0, aiHistoryLimit);
            saveAiConversations();
            renderAiHistory();
        };

        const aiAnswers = [
            {
                keywords: ['who was', 'about', 'biography', 'maharanapratap', 'pratap', 'introduction'],
                answer: 'Maharana Pratap Singh I was the 13th Rana of Mewar. He is remembered for defending Mewar independence, refusing Mughal submission, and leading a long resistance from the Aravalli hills.'
            },

            {
                keywords: ['birth', 'born', 'early', 'childhood', 'kumbhalgarh'],
                answer: 'Maharana Pratap was born on May 9, 1540, at Kumbhalgarh Fort. He was the eldest son of Maharana Udai Singh II and Rani Jaiwanta Bai (as commonly described). From a young age, he was trained in leadership and warfare.'
            },
            {
                keywords: ['udai singh', 'udai singh ii', 'father', 'parents'],
                answer: 'Udai Singh II was Maharana Pratap\'s father and ruler of Mewar before him. After Udai Singh II\'s death in 1572, Pratap was recognized by the nobles as the next Rana.'
            },
            {
                keywords: ['ajabde', 'ajabde bai', 'ajabde bai punwar', 'consort', 'wife'],
                answer: 'Ajabde Bai Punwar was Maharana Pratap\'s chief consort. She is remembered as an important part of his royal household and family legacy.'
            },
            {
                keywords: ['family', 'children', 'amar singh', 'successor', 'amarsingh', 'amar singh i'],
                answer: 'Pratap\'s successor was Amar Singh I. In the royal tradition, Pratap\'s family included multiple sons and daughters, and Amar Singh I became the key continuation of Mewar\'s leadership after him.'
            },
            {
                keywords: ['battle', 'haldighati', 'haldighati yuddh', 'war', 'akbar', 'mughal', 'man singh'],
                answer: 'The Battle of Haldighati was fought in 1576 between Maharana Pratap and Mughal forces led by Man Singh I. The Mughals held the battlefield, but Pratap survived by retreating to the hills, regrouped, and continued resisting Mughal control.'
            },
            {
                keywords: ['chetak', 'horse', 'wounded', 'rawat jhala','escape', 'loyalty', 'courage'],
                answer: 'Chetak is remembered as Maharana Pratap\'s loyal horse. In popular tradition, Chetak carried the wounded Pratap away from Haldighati, becoming a symbol of loyalty and courage. (Some retellings also highlight the sacrifice of Rawat Jhala during the escape.)'
            },
            {
                keywords: ['rawat jhala', 'jhala', 'rawat', 'sacrifice'],
                answer: 'Rawat Jhala is remembered in the Haldighati tradition for drawing danger away and helping Pratap escape after the battle. His role is often described as a courageous diversion during a critical moment.'
            },
            {
                keywords: ['akbar', 'refuse', 'submission', 'submit', 'offer', 'diplomacy'],
                answer: 'Maharana Pratap refused Akbar because he would not surrender Mewar independence. He chose to preserve his kingdom\'s honor and autonomy rather than accept Mughal suzerainty, even though that meant continuing a difficult resistance.'
            },
            {
                keywords: ['bhamashah', 'bhil', 'allies', 'support', 'resources', 'financing'],
                answer: 'Bhamashah and the Bhil allies provided vital support to Maharana Pratap during his resistance. Their knowledge of the terrain, supplies, and financial help kept his forces strong while the Mughal army controlled the plains.'
            },
            {
                keywords: ['aftermath', 'after', 'what happened after', 'continued resistance', 'recovery', 'reconquer'],
                answer: 'After Haldighati, Pratap continued guerrilla warfare from the hills and slowly recovered parts of Mewar. His persistence allowed him to regain many outposts and keep Mughal rule from fully taking root in the region.'
            },
            {
                keywords: ['mewar', 'kingdom', 'rule', 'rana', 'chittorgarh'],
                answer: 'Mewar was Maharana Pratap\'s kingdom in present-day Rajasthan. He became its ruler in 1572 and defended independence through mountain warfare and alliances. Chittorgarh was an important region in Mewar\'s history before the move of resistance to the Aravalli hills.'
            },
            {
                keywords: ['chavand', 'chavandgarh', 'capital', 'aravalli', 'hill fortress'],
                answer: 'After setbacks, Pratap established a hill-fortress style base in the Aravalli region—often associated with Chavand. This helped Mewar sustain resistance using difficult terrain, local knowledge, and fast-moving raids.'
            },
            {
                keywords: ['guerrilla', 'guerrilla warfare', 'tactics', 'hit and run', 'hill warfare', 'raids', 'strategy', 'after'],
                answer: 'After Haldighati, Pratap adopted guerrilla tactics: quick raids, surprise attacks, and then withdrawing to safe terrain. This helped keep Mughal control incomplete while preserving Mewar\'s fighting strength.'
            },
            {
                keywords: ['bhil', 'bhils', 'allies', 'bhamashah', 'support', 'tribes'],
                answer: 'Maharana Pratap was supported by Bhil allies, who knew the Aravalli terrain well and helped the resistance survive. Bhamashah is also remembered for supporting Pratap by aiding resources and rebuilding capacity during the prolonged conflict.'
            },
            {
                keywords: ['reconquest', 'recovered', 'udaipur', 'gogunda', 'mandal', 'pandwara', 'outposts', '36'],
                answer: 'As Mughal pressure eased after 1579, Pratap recovered many areas of Mewar, including places like Udaipur, Gogunda, Mandal, and Pandwara (as described in your site pages). By the mid-1580s, he had regained a large number of outposts.'
            },
            {
                keywords: ['death', 'died', 'chavand', 'january 19', '1597', 'hunting'],
                answer: 'Maharana Pratap died on January 19, 1597, at Chavand (as commonly stated). His later years are associated with continued resistance and recovery of territories around Mewar.'
            },
            {
                keywords: ['legacy', 'famous', 'remembered', 'inspire', 'jayanti', 'pratap jayanti', 'valor', 'resistance'],
                answer: 'Maharana Pratap\'s legacy is courage, self-respect, and steadfast resistance against domination. Maharana Pratap Jayanti is celebrated to honor his birth and his place in Rajput and Indian history.'
            },
            {
                keywords: ['timeline', 'dates', 'events', 'when', 'born', '1572', '1576', '1597'],
                answer: 'Key dates: born in 1540 (Kumbhalgarh), became Rana of Mewar in 1572, fought at Haldighati in 1576, established later resistance in the Aravalli region (often linked with Chavand), and died in 1597.'
            }
        ];

        const aiAdvancedFacts = [
            {
                keywords: ['who', 'about', 'biography', 'maharanapratap', 'pratap', 'introduction'],
                facts: [
                    'He was born in 1540 at Kumbhalgarh Fort in the Sisodia Rajput family of Mewar.',
                    'He became ruler of Mewar in 1572 after the death of Udai Singh II.',
                    'His reign is remembered for resistance against Mughal expansion under Akbar.',
                    'He rebuilt strength from the Aravalli hills instead of accepting submission.'
                ],
                context: 'His story is not only about one battle. It is about a long political and military struggle to protect Mewar identity, sovereignty, and morale.',
                conclusion: 'Maharana Pratap became a lasting symbol of courage because he chose hardship and resistance over surrender.'
            },
            {
                keywords: ['battle', 'haldighati', 'haldighati yuddh', 'war', 'akbar', 'mughal', 'man singh'],
                facts: [
                    'The Battle of Haldighati was fought in 1576 near Gogunda in the Haldighati pass.',
                    'Maharana Pratap faced Mughal forces led by Man Singh I of Amber.',
                    'The Mughals held the battlefield, but they did not capture Pratap.',
                    'After the battle, Pratap continued resistance from the hills instead of ending the struggle.'
                ],
                context: 'Haldighati matters because it shows the difference between winning ground for a day and permanently subduing a kingdom. Pratap survived, regrouped, and kept Mewar politically alive.',
                conclusion: 'The battle became famous because Pratap did not allow one military setback to become final defeat.'
            },
            {
                keywords: ['chetak', 'horse', 'wounded', 'rawat jhala', 'escape', 'loyalty', 'courage'],
                facts: [
                    'Chetak is remembered in popular tradition as Maharana Pratap\'s loyal horse.',
                    'The best-known story says Chetak carried the wounded Pratap away after Haldighati.',
                    'Rawat Jhala is also remembered for helping draw danger away during the crisis.',
                    'The story represents loyalty, sacrifice, and the emotional bond between warrior and companion.'
                ],
                context: 'Some details come from heroic tradition, but the story remains powerful because it expresses the values people associate with Pratap: duty, bravery, and loyalty under pressure.',
                conclusion: 'Chetak became more than a horse in memory; he became a symbol of devotion in the Maharana Pratap story.'
            },
            {
                keywords: ['guerrilla', 'guerrilla warfare', 'tactics', 'hit and run', 'hill warfare', 'raids', 'strategy', 'after'],
                facts: [
                    'Pratap used the Aravalli terrain to avoid fighting only on Mughal terms.',
                    'His forces relied on fast movement, surprise raids, and withdrawal to difficult ground.',
                    'Local allies and knowledge of hills, forests, and passes helped his resistance survive.',
                    'This strategy allowed Mewar to recover strength even when the plains were under pressure.'
                ],
                context: 'His strategy was practical. A smaller force could not always defeat a larger empire in open battle, so Pratap used terrain, timing, and endurance as weapons.',
                conclusion: 'The guerrilla strategy helped turn survival into recovery for Mewar.'
            },
            {
                keywords: ['bhamashah', 'bhil', 'allies', 'support', 'resources', 'financing', 'tribes'],
                facts: [
                    'Bhamashah is remembered for providing crucial financial support to Pratap.',
                    'Bhil allies helped with terrain knowledge, mobility, and local support.',
                    'The resistance depended on more than royal soldiers; it needed networks, supplies, and trust.',
                    'These alliances helped Pratap keep fighting during the hardest years.'
                ],
                context: 'A long resistance cannot survive on courage alone. Food, money, intelligence, shelter, and local cooperation are what keep a campaign alive.',
                conclusion: 'Bhamashah and the Bhil allies show that Pratap\'s struggle was supported by a wider Mewar community.'
            },
            {
                keywords: ['mewar', 'kingdom', 'rule', 'rana', 'chittorgarh', 'chavand', 'aravalli', 'capital'],
                facts: [
                    'Mewar was Pratap\'s kingdom in present-day Rajasthan.',
                    'Chittorgarh was central to Mewar history, while later resistance operated from hill regions.',
                    'Chavand is associated with Pratap\'s later base and recovery efforts.',
                    'The Aravalli hills gave Mewar defensive depth against a stronger imperial army.'
                ],
                context: 'Mewar was not just land to Pratap; it represented dynasty, duty, and independence. Protecting it meant adapting the capital, military style, and political life to harsh conditions.',
                conclusion: 'Mewar survived because Pratap turned difficult geography into a source of strength.'
            },
            {
                keywords: ['death', 'died', 'chavand', 'january 19', '1597', 'hunting', 'aftermath', 'after'],
                facts: [
                    'Maharana Pratap died on January 19, 1597, at Chavand according to common accounts.',
                    'His successor was Amar Singh I.',
                    'By his later years, Pratap had recovered important parts of Mewar.',
                    'His final legacy was continued resistance and the instruction to preserve Mewar independence.'
                ],
                context: 'His death did not erase the cause he represented. The memory of his refusal to submit continued through his family, later Rajput memory, and modern public culture.',
                conclusion: 'Pratap is remembered because his life ended, but his example of self-respect continued.'
            },
            {
                keywords: ['legacy', 'famous', 'remembered', 'inspire', 'jayanti', 'pratap jayanti', 'valor', 'resistance'],
                facts: [
                    'He is celebrated as a national and Rajput hero.',
                    'Maharana Pratap Jayanti honors his birth and his resistance.',
                    'Statues, stories, films, poems, and school lessons keep his memory alive.',
                    'His legacy is tied to courage, independence, loyalty, and refusal to surrender.'
                ],
                context: 'People remember Pratap because his story gives a clear moral image: a ruler who accepted hardship to defend honor and autonomy.',
                conclusion: 'His legacy remains strong because it speaks to bravery, dignity, and love for homeland.'
            },
            {
                keywords: ['timeline', 'dates', 'events', 'when', 'born', '1572', '1576', '1597'],
                facts: [
                    '1540: Birth at Kumbhalgarh Fort.',
                    '1572: Accession as Rana of Mewar.',
                    '1576: Battle of Haldighati.',
                    'After 1576: Hill resistance and recovery campaigns.',
                    '1597: Death at Chavand.'
                ],
                context: 'The timeline shows a steady arc: birth into royal duty, accession during crisis, a famous battle, years of resistance, and a legacy that outlived him.',
                conclusion: 'The key dates make Pratap\'s life easier to understand as a long struggle, not a single event.'
            }
        ];

        const defaultAdvancedFacts = [
            'Maharana Pratap was a ruler of Mewar from 1572 to 1597.',
            'He is best known for resisting Mughal dominance under Emperor Akbar.',
            'The Battle of Haldighati in 1576 became the most famous event of his life.',
            'His later resistance relied on the Aravalli hills, loyal allies, and guerrilla tactics.'
        ];
        const aiResponseDisclaimer = 'This answer was generated by AI. Please verify important details independently.';

        const isPratapHistoryQuestion = question => {
            return /\b(maharana|pratap|haldighati|chetak|mewar|akbar|mughal|rajput|bhamashah|bhil|chavand|aravalli|rawat jhala|ajabde)\b/i.test(question);
        };

        const getAiResources = question => {
            const topic = (question || '')
                .replace(/[?!]+$/g, '')
                .replace(/\b(please|can you|could you|would you|tell me|give me|explain|describe|what happened in|what happened at|what is|what are|who is|who was|where is|when was|why did|how did|how does|how is|about)\b/gi, ' ')
                .replace(/\s+/g, ' ')
                .trim() || 'Maharana Pratap';
            const normalizedTopic = topic.toLowerCase().replace(/[?.!]+$/g, '').trim();
            if (/^(hi|hello|hey|namaste|hlo|jai|jai hind|jai maharana|thanks|thank you|dhanyavaad|shukriya|how are you|how r u|how r u doing|how r u feeling|can you help me|can u help me|can u help|can you help)$/.test(normalizedTopic) ||
                /^-?\d+(?:\.\d+)?\s*(?:\+|-|\*|x|\/|plus|minus|times|multiplied by|divided by)\s*-?\d+(?:\.\d+)?$/i.test(normalizedTopic)) {
                return [];
            }

            const worldCatSearch = new URL('https://search.worldcat.org/search');
            worldCatSearch.searchParams.set('q', topic);
            const archiveSearch = new URL('https://archive.org/search');
            archiveSearch.searchParams.set('query', topic);

            const links = [
                { label: 'WorldCat library results', href: worldCatSearch.href },
                { label: 'Internet Archive results', href: archiveSearch.href }
            ];

            const relatedTopicPages = [
                {
                    pattern: /\b(maharana|pratap)\b/i,
                    label: 'Maharana Pratap: history and conflicts',
                    href: 'https://vajiramandravi.com/upsc-exam/maharana-pratap/'
                },
                {
                    pattern: /\b(maharana|pratap|haldighati|chetak)\b/i,
                    label: 'Rajasthan Tourism: Haldighati',
                    href: 'https://www.tourism.rajasthan.gov.in/haldighati.html'
                },
                {
                    pattern: /\b(udaipur|mewar)\b/i,
                    label: 'Rajasthan Tourism: Udaipur',
                    href: 'https://www.tourism.rajasthan.gov.in/udaipur.html'
                },
                {
                    pattern: /\bchittorgarh\b/i,
                    label: 'Rajasthan Tourism: Chittorgarh',
                    href: 'https://www.tourism.rajasthan.gov.in/chittorgarh.html'
                }
            ];
            relatedTopicPages.forEach(page => {
                if (page.pattern.test(topic)) links.push({ label: page.label, href: page.href });
            });

            return links;
        };

        const appendAiReferences = (answer, question) => {
            const links = getAiResources(question);
            if (links.length === 0) return;

            answer.appendChild(document.createElement('br'));
            const label = document.createElement('span');
            label.className = 'ai-answer-references-label';
            label.textContent = 'References: ';
            answer.appendChild(label);

            links.forEach((link, index) => {
                if (index > 0) {
                    answer.appendChild(document.createTextNode(' · '));
                }

                const anchor = document.createElement('a');
                anchor.className = 'ai-answer-reference-link';
                anchor.href = link.href;
                anchor.target = '_blank';
                anchor.rel = 'noopener noreferrer';
                anchor.textContent = link.label;
                answer.appendChild(anchor);
            });
        };

        const createAiMessageHeading = (speaker) => {
            const heading = document.createElement('div');
            heading.className = 'ai-message-heading';

            if (speaker === 'Synergy AI') {
                const mark = document.createElement('span');
                mark.className = 'ai-brand-mark ai-message-logo';
                mark.setAttribute('aria-hidden', 'true');

                const logo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                logo.classList.add('ai-brand-logo');
                logo.setAttribute('viewBox', '0 0 32 32');
                logo.setAttribute('fill', 'none');

                const star = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                star.setAttribute('d', 'M16 3.5 19.3 12.7 28.5 16l-9.2 3.3L16 28.5l-3.3-9.2L3.5 16l9.2-3.3L16 3.5Z');
                star.setAttribute('fill', 'currentColor');

                const sparkle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                sparkle.setAttribute('d', 'm25.5 3 .9 2.6L29 6.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z');
                sparkle.setAttribute('fill', 'currentColor');
                sparkle.setAttribute('opacity', '.65');

                logo.append(star, sparkle);
                mark.appendChild(logo);
                heading.appendChild(mark);
            }

            const name = document.createElement('strong');
            name.textContent = speaker;
            heading.appendChild(name);
            return heading;
        };

        const addAiMessage = (speaker, text, type, options = {}) => {
            const message = document.createElement('div');
            message.className = `ai-message ai-message-${type}`;

            const copy = document.createElement('p');
            copy.className = 'ai-message-content';
            copy.textContent = text;
            if (type === 'bot') {
                appendAiReferences(copy, options.resourceQuery);
            }

            message.appendChild(createAiMessageHeading(speaker));
            message.appendChild(copy);
            if (Array.isArray(options.images) && options.images.length > 0) {
                const imageGrid = document.createElement('div');
                imageGrid.className = 'ai-image-results';
                options.images.forEach(image => {
                    const card = document.createElement('figure');
                    card.className = 'ai-image-card';
                    const thumbnail = document.createElement('img');
                    thumbnail.src = image.src;
                    thumbnail.alt = image.name;
                    thumbnail.loading = 'lazy';
                    thumbnail.setAttribute('role', 'button');
                    thumbnail.setAttribute('tabindex', '0');
                    thumbnail.setAttribute('aria-label', `Open ${image.name} in full view`);
                    if (image.fullSrc && isAllowedAiImageSource(image.fullSrc)) {
                        thumbnail.dataset.fullSrc = image.fullSrc;
                    }
                    if (image.sourceUrl && isAllowedCommonsSourcePage(image.sourceUrl)) {
                        thumbnail.dataset.lightboxSource = image.sourceUrl;
                    }
                    const caption = document.createElement('figcaption');
                    caption.textContent = image.name;
                    card.append(thumbnail, caption);
                    if (image.sourceLabel || image.artist || image.license) {
                        const credit = document.createElement('p');
                        credit.className = 'ai-image-credit';
                        credit.textContent = image.sourceLabel || [
                            image.artist ? `By ${image.artist}` : '',
                            image.license
                        ].filter(Boolean).join(' · ');
                        card.appendChild(credit);
                    }
                    if (image.sourceUrl && isAllowedCommonsSourcePage(image.sourceUrl)) {
                        const sourceLink = document.createElement('a');
                        sourceLink.className = 'ai-image-source';
                        sourceLink.href = image.sourceUrl;
                        sourceLink.target = '_blank';
                        sourceLink.rel = 'noopener noreferrer';
                        sourceLink.textContent = 'Source & license';
                        card.appendChild(sourceLink);
                    }
                    imageGrid.appendChild(card);
                });
                message.appendChild(imageGrid);
            }
            if (options.disclaimer) {
                const disclaimer = document.createElement('span');
                disclaimer.className = 'ai-answer-disclaimer';
                disclaimer.textContent = options.disclaimer;
                message.appendChild(disclaimer);
            }
            aiWindow.appendChild(message);

            if (options.scrollToBottom !== false) {
                aiWindow.scrollTop = aiWindow.scrollHeight;
            }
        };

        const addAiWelcomeMessage = () => {
            const message = document.createElement('div');
            message.className = 'ai-message ai-message-bot ai-welcome-card';

            const orbWrap = document.createElement('div');
            orbWrap.className = 'ai-nova-orb-wrap';
            orbWrap.setAttribute('aria-hidden', 'true');

            const orbHalo = document.createElement('div');
            orbHalo.className = 'ai-nova-orb-halo';
            const orb = document.createElement('div');
            orb.className = 'ai-nova-orb';
            const orbCore = document.createElement('div');
            orbCore.className = 'ai-nova-orb-core';
            const orbShine = document.createElement('div');
            orbShine.className = 'ai-nova-orb-shine';
            orb.append(orbCore, orbShine);
            orbWrap.append(orbHalo, orb);

            const heading = document.createElement('div');
            heading.className = 'ai-welcome-heading';

            const mark = document.createElement('span');
            mark.className = 'ai-welcome-mark';
            mark.setAttribute('aria-hidden', 'true');

            const logo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            logo.setAttribute('class', 'ai-welcome-logo');
            logo.setAttribute('viewBox', '0 0 32 32');
            logo.setAttribute('fill', 'none');
            logo.setAttribute('aria-hidden', 'true');
            const star = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            star.setAttribute('d', 'M16 3.5 19.3 12.7 28.5 16l-9.2 3.3L16 28.5l-3.3-9.2L3.5 16l9.2-3.3L16 3.5Z');
            star.setAttribute('fill', 'currentColor');
            const sparkle = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            sparkle.setAttribute('d', 'm25.5 3 .9 2.6L29 6.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z');
            sparkle.setAttribute('fill', 'currentColor');
            sparkle.setAttribute('opacity', '.65');
            logo.append(star, sparkle);
            mark.appendChild(logo);

            const titleGroup = document.createElement('div');
            titleGroup.className = 'ai-welcome-title-group';

            const eyebrow = document.createElement('span');
            eyebrow.className = 'ai-welcome-eyebrow';
            eyebrow.textContent = 'YOUR HISTORY COMPANION';

            const title = document.createElement('h3');
            title.className = 'ai-welcome-title';
            title.textContent = 'Welcome to Synergy AI';

            titleGroup.append(eyebrow, title);
            heading.append(mark, titleGroup);

            const copy = document.createElement('p');
            copy.className = 'ai-welcome-copy';
            copy.textContent = 'Curious about Maharana Pratap or Mewar? Ask me about their history, people, and legacy.';

            const hint = document.createElement('span');
            hint.className = 'ai-welcome-hint';
            hint.textContent = 'Choose a topic below or ask your own question.';

            message.append(orbWrap, heading, copy, hint);
            aiWindow.appendChild(message);
            aiWindow.scrollTop = 0;
        };

        const addAiLoadingMessage = (label = 'Thinking') => {
            const message = document.createElement('div');
            message.className = 'ai-message ai-message-bot ai-message-loading';
            message.setAttribute('role', 'status');

            const loading = document.createElement('span');
            loading.className = 'ai-loading';

            const orb = document.createElement('span');
            orb.className = 'ai-thinking-orb';
            orb.setAttribute('aria-hidden', 'true');

            const orbCore = document.createElement('span');
            orbCore.className = 'ai-thinking-orb-core';
            orb.appendChild(orbCore);

            const text = document.createElement('span');
            text.className = 'ai-loading-label';
            text.textContent = label;

            const dots = document.createElement('span');
            dots.className = 'ai-loading-dots';
            dots.setAttribute('aria-hidden', 'true');

            for (let i = 0; i < 3; i += 1) {
                dots.appendChild(document.createElement('span'));
            }

            const progress = document.createElement('span');
            progress.className = 'ai-search-progress';
            progress.setAttribute('aria-hidden', 'true');

            const progressIndicator = document.createElement('span');
            progressIndicator.className = 'ai-search-progress-indicator';
            progress.appendChild(progressIndicator);

            loading.append(orb, text, dots, progress);
            message.appendChild(createAiMessageHeading('Synergy AI'));
            message.appendChild(loading);
            aiWindow.appendChild(message);
            aiWindow.scrollTop = aiWindow.scrollHeight;
            aiWindow.setAttribute('aria-busy', 'true');

            return message;
        };

        const removeAiLoadingMessage = (message) => {
            if (message && message.parentNode) {
                message.parentNode.removeChild(message);
            }

            aiWindow.setAttribute('aria-busy', 'false');
        };

        const setAiFormBusy = (isBusy) => {
            aiForm.classList.toggle('is-loading', isBusy);
        };

        const wait = (milliseconds) => new Promise(resolve => {
            window.setTimeout(resolve, milliseconds);
        });

        const createAiConversation = question => {
            const id = typeof window.crypto?.randomUUID === 'function'
                ? window.crypto.randomUUID()
                : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
            const title = question.length > 48 ? `${question.slice(0, 45).trim()}...` : question;
            const conversation = { id, title, updatedAt: Date.now(), messages: [] };
            aiConversations.unshift(conversation);
            aiConversations = aiConversations.slice(0, aiHistoryLimit);
            currentConversationId = id;
            saveAiConversations();
            renderAiHistory();
        };

        const openAiConversation = id => {
            const conversation = aiConversations.find(item => item.id === id);
            if (!conversation) return;

            aiRequestToken += 1;
            setAiFormBusy(false);
            aiWindow.setAttribute('aria-busy', 'false');
            setAiToolsMenuOpen(false);
            setAiHistoryOpen(false);
            currentConversationId = id;
            aiWindow.replaceChildren();
            if (aiToolShell) aiToolShell.classList.add('has-conversation');

            conversation.messages.forEach(message => {
                addAiMessage(
                    message.role === 'user' ? 'You' : 'Synergy AI',
                    message.content,
                    message.role,
                    {
                        ...(message.disclaimer ? { disclaimer: message.disclaimer } : {}),
                        resourceQuery: message.resourceQuery || conversation.title,
                        images: message.images
                    }
                );
            });
            renderAiHistory();
        };

        const deleteAiConversation = id => {
            aiConversations = aiConversations.filter(conversation => conversation.id !== id);
            if (currentConversationId === id) {
                resetAiChat();
            }
            saveAiConversations();
            renderAiHistory();
        };

        const scoreKeywordList = (normalizedQuestion, keywords) => {
            return keywords.reduce((total, keyword) => {
                const normalizedKeyword = keyword.toLowerCase();
                const weight = normalizedKeyword.includes(' ') ? 2 : 1;
                return total + (normalizedQuestion.includes(normalizedKeyword) ? weight : 0);
            }, 0);
        };

        const getBestKeywordMatch = (items, question) => {
            const normalizedQuestion = question.toLowerCase();
            let bestMatch = null;
            let bestScore = 0;

            items.forEach(item => {
                const score = scoreKeywordList(normalizedQuestion, item.keywords);

                if (score > bestScore) {
                    bestScore = score;
                    bestMatch = item;
                }
            });

            return bestMatch;
        };

        const getAiAnswer = (question) => {
            const bestMatch = getBestKeywordMatch(aiAnswers, question);

            if (bestMatch) {
                return bestMatch.answer;
            }

            return 'I can answer questions about Maharana Pratap\'s biography, Haldighati, Chetak, Mewar, allies, timeline, and legacy.';
        };

        const uniqueList = (items) => {
            const seen = new Set();
            return items.filter(item => {
                if (!item || seen.has(item)) return false;
                seen.add(item);
                return true;
            });
        };

        const trimToSentences = (text, sentenceLimit) => {
            const cleaned = (text || '').replace(/\s+/g, ' ').trim();
            if (!cleaned) return '';

            const sentences = cleaned.match(/[^.!?]+[.!?]+/g);
            if (!sentences) {
                return cleaned.length > 700 ? `${cleaned.slice(0, 700).trim()}...` : cleaned;
            }

            return sentences.slice(0, sentenceLimit).join(' ').trim();
        };

        const buildAdvancedLocalAnswer = (question, bestMatch) => {
            const advancedMatch = getBestKeywordMatch(aiAdvancedFacts, question);
            const facts = uniqueList([
                ...((advancedMatch && advancedMatch.facts) || []),
                ...defaultAdvancedFacts
            ]).slice(0, 7);

            const overview = bestMatch
                ? bestMatch.answer
                : 'I can answer from the Maharana Pratap history knowledge built into this site.';
            const context = advancedMatch
                ? advancedMatch.context
                : 'This topic connects to the larger story of Maharana Pratap: Mewar independence, resistance under pressure, and the memory of Rajput courage.';
            const conclusion = advancedMatch
                ? advancedMatch.conclusion
                : 'The main idea is that Pratap is remembered for courage, endurance, and refusal to surrender Mewar autonomy.';

            return `${overview}\n\nKey details:\n- ${facts.join('\n- ')}\n\nContext:\n${context}\n\nConclusion:\n${conclusion}`;
        };

        const buildAdvancedFallbackAnswer = (question) => {
            return `I could not find a strong built-in match for "${question}", but I can still keep the answer inside this chat.\n\nTry asking with a clearer topic name, a person, a place, or a historical event. For the strongest answers on this site, ask about Maharana Pratap, Haldighati, Chetak, Mewar, Chavand, Bhamashah, Bhil allies, timeline, death, or legacy.\n\nConclusion:\nThis static website can answer from its built-in history knowledge and in-page knowledge lookup, So the Ai tool make mistakes or Even Show inappropriate answer.`;
        };

        const getConversationAnswer = (question, isAdvanced) => {
            const normalized = normalizeUserQuery(question);

            if (/^(hi|hello|hey|namaste|hlo|jai|jai hind|jai maharana)/.test(normalized)) {
                return isAdvanced
                    ? 'Namaste. I am ready to answer in Advanced Mode with a detailed response.\n\nYou can ask about Maharana Pratap, Haldighati, Chetak, Mewar, Rajput history, or another clear topic.'
                    : 'Namaste. Ask me anything about Maharana Pratap or a history topic.';
            }

            if (/\b(thank you|thanks|dhanyavaad|shukriya)\b/.test(normalized)) {
                return 'You are welcome. Jai Maharana Pratap.';
            }

             if(/\b(how are you|how r u|how r u doing|how r u doing|how r u feeling)\b/.test(normalized)){
                return 'I am an AI assistant, so I do not have feelings, but I am here to help you with your questions about Maharana Pratap and related history topics.';
            }

            if(/\b(can you help me|can u help me|can u help|can you help)\b/.test(normalized)){
                return 'Yes, I can help you. Please ask your question about Maharana Pratap, Haldighati, Chetak, Mewar, or related history topics.';
            }

            if(/\b(city classic gym kurali|city classic gym|city classic gym kurali punjab)\b/.test(normalized)){
                return 'City Classic Gym Kurali is a fitness center located in Kurali, Punjab, India. It offers a range of gym equipment, personal training, and fitness classes to help members achieve their health and wellness goals.';
            
            }
            
            if(/\b(kurali punjab|kurali|kurali city)\b/.test(normalized)){
                return 'Kurali is a town in the Mohali district of Punjab, India. It is known for its local markets, educational institutions, and proximity to Chandigarh. The town has a mix of residential and commercial areas and serves as a hub for nearby villages.';
            }

            if(/\b(chandigarh|chandigarh city|chandigarh punjab)\b/.test(normalized)){
                return 'Chandigarh is a union territory and the capital of the Indian states of Punjab and Haryana. It is known for its well-planned layout, modern infrastructure, and cultural significance.';
            }

            if(/\b(udaipur|udaipur city|udaipur rajasthan)\b/.test(normalized)){
                return 'Udaipur is a city in the Indian state of Rajasthan, known for its rich history, palaces, lakes, and cultural heritage. It is often referred to as the "City of Lakes" and is a popular tourist destination.';
            }
            return null;
        };

        const getSimpleCalculationAnswer = (question, isAdvanced) => {
            const normalized = question.toLowerCase().replace(/,/g, '');
            const match = normalized.match(/(-?\d+(?:\.\d+)?)\s*(\+|-|\*|x|\/|plus|minus|times|multiplied by|divided by)\s*(-?\d+(?:\.\d+)?)/);
            if (!match) return null;

            const left = Number(match[1]);
            const operator = match[2];
            const right = Number(match[3]);
            let result;
            let label;

            if (operator === '+' || operator === 'plus') {
                result = left + right;
                label = 'addition';
            } else if (operator === '-' || operator === 'minus') {
                result = left - right;
                label = 'subtraction';
            } else if (operator === '*' || operator === 'x' || operator === 'times' || operator === 'multiplied by') {
                result = left * right;
                label = 'multiplication';
            } else {
                if (right === 0) {
                    return 'Division by zero is undefined.';
                }

                result = left / right;
                label = 'division';
            }

            const roundedResult = Number.isInteger(result) ? String(result) : String(Number(result.toFixed(6)));
            const shortAnswer = `${left} ${operator} ${right} = ${roundedResult}.`;

            if (!isAdvanced) {
                return shortAnswer;
            }

            return `${shortAnswer}\n\nSteps:\n- Identify the operation: ${label}.\n- Use the two numbers: ${left} and ${right}.\n- Calculate the result: ${roundedResult}.\n\nConclusion:\nThe answer is ${roundedResult}.`;
        };

        const fetchWikipediaTopic = async (question, detailed = false) => {
            if (typeof window.fetch !== 'function') return null;

            const query = question
                .replace(/[?!]+$/g, '')
                .replace(/\b(please|can you|could you|would you|tell me|about|explain|describe|give me|show me|what is|what are|who is|who was|where is|when was|why did|how did|how does|how is)\b/gi, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            if (query.length < 2) return null;

            const searchUrl = new URL('https://en.wikipedia.org/w/api.php');
            searchUrl.searchParams.set('action', 'query');
            searchUrl.searchParams.set('list', 'search');
            searchUrl.searchParams.set('srsearch', query);
            searchUrl.searchParams.set('srlimit', '1');
            searchUrl.searchParams.set('format', 'json');
            searchUrl.searchParams.set('origin', '*');

            const searchResponse = await fetch(searchUrl.toString(), { credentials: 'omit' });
            if (!searchResponse.ok) {
                throw new Error('Wikipedia search request failed.');
            }

            const searchData = await searchResponse.json();
            const title = searchData &&
                searchData.query &&
                searchData.query.search &&
                searchData.query.search[0] &&
                searchData.query.search[0].title;

            if (!title) return null;

            const extractUrl = new URL('https://en.wikipedia.org/w/api.php');
            extractUrl.searchParams.set('action', 'query');
            extractUrl.searchParams.set('prop', 'extracts');
            if (!detailed) {
                extractUrl.searchParams.set('exintro', '1');
            }
            extractUrl.searchParams.set('explaintext', '1');
            extractUrl.searchParams.set('redirects', '1');
            extractUrl.searchParams.set('titles', title);
            extractUrl.searchParams.set('format', 'json');
            extractUrl.searchParams.set('origin', '*');

            const extractResponse = await fetch(extractUrl.toString(), { credentials: 'omit' });
            if (!extractResponse.ok) {
                throw new Error('Wikipedia article request failed.');
            }

            const extractData = await extractResponse.json();
            const pages = extractData && extractData.query && extractData.query.pages
                ? Object.values(extractData.query.pages)
                : [];
            const page = pages.find(item => item && item.extract);

            if (!page) return null;

            return {
                title: page.title || title,
                extract: page.extract
            };
        };

        const buildWikipediaAnswer = (question, topic, isAdvanced) => {
            const articleText = (topic.extract || '').trim();
            if (!articleText) return null;

            if (!isAdvanced) {
                return `${topic.title}: ${trimToSentences(articleText, 2)}`;
            }

            const articleLimit = 12000;
            const detailedText = articleText.slice(0, articleLimit).trim();
            const wasTruncated = articleText.length > articleLimit;
            const articleUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(topic.title.replace(/ /g, '_'))}`;
            const licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';

            return `Detailed knowledge Answer For Your search" ${question}"\n\n${detailedText}${wasTruncated ? '\n\n"Browsing for more"' : ''}.`;
        };

        const resolveAiAnswer = async (question, options = {}) => {
            const isAdvanced = options.advanced === true;
            const conversationAnswer = getConversationAnswer(question, isAdvanced);
            const isConversational = /^(hi|hello|hey|namaste|hlo|jai|jai hind|jai maharana|thanks|thank you|dhanyavaad|shukriya|how are you|how r u|how r u doing|how r u feeling|can you help me|can u help me|can u help|can you help)[?.!]*$/i
                .test(normalizeUserQuery(question));
            if (conversationAnswer && (!isAdvanced || isConversational)) return conversationAnswer;

            const calculationAnswer = getSimpleCalculationAnswer(question, isAdvanced);
            if (calculationAnswer) return calculationAnswer;

            const bestMatch = getBestKeywordMatch(aiAnswers, question);

            if (!isAdvanced && bestMatch && isPratapHistoryQuestion(question)) {
                return getAiAnswer(question);
            }

            try {
                const wikiTopic = await fetchWikipediaTopic(question, isAdvanced);
                const wikiAnswer = wikiTopic ? buildWikipediaAnswer(question, wikiTopic, isAdvanced) : null;

                if (wikiAnswer) {
                    return wikiAnswer;
                }
            } catch (error) {
                console.error('AI knowledge lookup failed', error);
            }

            if (isAdvanced) {
                return 'I could not load this article for this topic. error: ' + (error && error.message ? error.message : 'unknown') + '\n\n' + buildAdvancedFallbackAnswer(question);
            }

            return 'I can answer inside this chat. Try asking about Maharana Pratap, Haldighati, Chetak, Mewar, or type a clear topic name for a general answer.';
        };
        const resetAiChat = () => {
            aiRequestToken += 1;
            setAiFormBusy(false);
            aiWindow.setAttribute('aria-busy', 'false');
            setAiToolsMenuOpen(false);
            setAiHistoryOpen(false);
            currentConversationId = null;
            if (aiToolShell) aiToolShell.classList.remove('has-conversation');
            aiWindow.innerHTML = '';
            addAiWelcomeMessage();
            aiInput.value = '';
            renderAiHistory();
        };

        const getImageSearchTopic = question => {
            const topic = question
                .replace(/\b(?:i want you to|i want to|i would like to|show|find|search|give|display|provide|generate|create|make|draw|design|produce|can you|could you|would you|please|i|want|would|like|you|to|me|some|the|an|a|images?|photos?|pictures?|wallpapers?|artwork|illustrations?|drawings?|of|for)\b/gi, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            return topic || question.trim();
        };

        const getRequestedSiteImages = question => {
            if (!/\bchetak\b/i.test(question) &&
                !(/\bhorse\b/i.test(question) && /\b(?:maharana|pratap)\b/i.test(question))) return [];
            return [{
                name: 'Chetak horse image',
                src: 'chetak.jpg',
                sourceLabel: 'From this website'
            }];
        };

        const cleanCommonsMetadata = value => (value || '')
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/gi, ' ')
            .replace(/&amp;/gi, '&')
            .replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, '\'')
            .replace(/\s+/g, ' ')
            .trim();

        const searchCommonsImages = async question => {
            const topic = getImageSearchTopic(question);
            const searchTopic = /\bchetak\b/i.test(topic) && !/\b(?:bajaj|scooter|motorcycle|helicopter)\b/i.test(topic)
                ? `Maharana Pratap ${topic.replace(/\bchetak\b/i, '').replace(/\bhorse\b/i, '').trim()} Chetak`.replace(/\s+/g, ' ').trim()
                : topic;
            const url = new URL('https://commons.wikimedia.org/w/api.php');
            url.searchParams.set('action', 'query');
            url.searchParams.set('generator', 'search');
            url.searchParams.set('gsrsearch', searchTopic);
            url.searchParams.set('gsrnamespace', '6');
            url.searchParams.set('gsrlimit', '8');
            url.searchParams.set('prop', 'imageinfo');
            url.searchParams.set('iiprop', 'url|extmetadata');
            url.searchParams.set('iiurlwidth', '480');
            url.searchParams.set('format', 'json');
            url.searchParams.set('origin', '*');

            const response = await fetch(url.toString(), { credentials: 'omit' });
            if (!response.ok) {
                throw new Error(`Wikimedia Commons image search failed (${response.status}).`);
            }

            const data = await response.json();
            if (data && data.error) {
                throw new Error(`Wikimedia Commons image search failed: ${data.error.info || data.error.code || 'unknown API error'}`);
            }
            const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
            return pages
                .sort((first, second) => (first.index || 0) - (second.index || 0))
                .map(page => {
                    const info = page.imageinfo && page.imageinfo[0];
                    if (!info || !info.thumburl || !info.descriptionurl) return null;

                    const metadata = info.extmetadata || {};
                    const license = metadata.LicenseShortName && metadata.LicenseShortName.value;
                    const artist = metadata.Artist && metadata.Artist.value;
                    const image = {
                        name: page.title.replace(/^File:/, '').replace(/_/g, ' '),
                        src: info.thumburl,
                        fullSrc: info.url,
                        sourceUrl: info.descriptionurl,
                        artist: cleanCommonsMetadata(artist).slice(0, 120),
                        license: cleanCommonsMetadata(license).slice(0, 80)
                    };
                    if (!isAllowedAiImageSource(image.src) || !isAllowedCommonsSourcePage(image.sourceUrl)) return null;
                    return image;
                })
                .filter(Boolean)
                .slice(0, 4);
        };

        const askAi = async (question, attachments = []) => {
            const cleanQuestion = (question || '').toString().trim();
            if (!cleanQuestion && attachments.length === 0) return;
            const submittedQuestion = cleanQuestion || 'Please help me with the attached image(s).';
            const asksForImageGeneration = attachments.length === 0 &&
                /\b(generate|create|make|draw|design|produce)\b/i.test(submittedQuestion) &&
                /\b(images?|photos?|pictures?|artwork|illustrations?|drawings?)\b/i.test(submittedQuestion);
            const asksForImages = attachments.length === 0 &&
                (/\b(images?|photos?|pictures?|wallpapers?)\b/i.test(submittedQuestion) || asksForImageGeneration);

            // Defensive: also block inside AI flow (voice + prompt clicks)
            if (isBlockedQuery(submittedQuestion)) {
                addAiWarning('Sorry, this site only supports educational/history questions.Please don\'t use these kind of slangs,offensive language or explicit terms here.');
                return;
            }

            if (!currentConversationId) {
                createAiConversation(submittedQuestion);
            }
            if (aiToolShell) aiToolShell.classList.add('has-conversation');
            const welcomeMessage = aiWindow.querySelector('.ai-welcome-card');
            if (welcomeMessage) welcomeMessage.remove();
            addAiMessage('You', submittedQuestion, 'user', { images: attachments });
            persistAiMessage('user', submittedQuestion, '', attachments);
            aiInput.value = '';
            pendingAiImages.splice(0, pendingAiImages.length);
            updateAiAttachmentPreview();
            if (aiAttachmentStatus) aiAttachmentStatus.textContent = '';
            const requestToken = aiRequestToken + 1;
            aiRequestToken = requestToken;
            const isAdvanced = advancedModeEnabled;
            const loadingLabel = asksForImages
                ? 'Searching for matching images'
                : isAdvanced
                    ? 'Checking relevant sources'
                    : 'Finding relevant information';
            const loadingMessage = addAiLoadingMessage(loadingLabel);
            setAiFormBusy(true);

            try {
                const minimumDelay = isAdvanced ? 650 : 350;
                let imageSearchFailed = false;
                const siteImages = asksForImages ? getRequestedSiteImages(submittedQuestion) : [];
                const imageSearchPromise = asksForImages
                    ? searchCommonsImages(submittedQuestion).catch(error => {
                        console.error('Wikimedia Commons image search failed', error);
                        imageSearchFailed = true;
                        return [];
                    })
                    : Promise.resolve([]);
                const [resolvedAnswer, images] = await Promise.all([
                    asksForImages
                        ? Promise.resolve('')
                        : attachments.length > 0 && /\b(what is in|what's in|describe|identify|recognize|analy[sz]e)\b/i.test(submittedQuestion)
                            ? Promise.resolve('I received your image, but this demo assistant cannot analyze uploaded image contents yet.')
                            : resolveAiAnswer(submittedQuestion, { advanced: isAdvanced }),
                    imageSearchPromise,
                    wait(minimumDelay)
                ]).then(results => [results[0], results[1]]);

                if (requestToken !== aiRequestToken) {
                    removeAiLoadingMessage(loadingMessage);
                    return;
                }

                removeAiLoadingMessage(loadingMessage);
                const displayedImages = asksForImages
                    ? [...siteImages, ...images].slice(0, 5)
                    : [];
                const imageTopic = getImageSearchTopic(submittedQuestion);
                let answer = resolvedAnswer;
                if (asksForImages) {
                    if (imageSearchFailed) {
                        answer = siteImages.length > 0
                            ? asksForImageGeneration
                                ? `I can't generate images myself, and online search is unavailable right now. Here is a matching image from this website for "${imageTopic}".`
                                : `I could not load additional online images right now, but here is the matching image from this website for "${imageTopic}".`
                            : asksForImageGeneration
                                ? "I can't generate images myself, and I couldn't load online image results just now. Please try again."
                                : 'I could not load image results from Wikimedia Commons just now. Check your connection and try again.';
                    } else if (displayedImages.length > 0) {
                        answer = asksForImageGeneration
                            ? siteImages.length > 0
                                ? `I can't generate images myself, but here is the matching image from this website and similar images from Wikimedia Commons for "${imageTopic}".`
                                : `I can't generate images myself, but here are similar images from Wikimedia Commons for "${imageTopic}".`
                            : siteImages.length > 0
                                ? `Here is the matching image from this website, along with more online images for "${imageTopic}".`
                                : `Here are images from Wikimedia Commons matching "${imageTopic}".`;
                    } else {
                        answer = asksForImageGeneration
                            ? `I can't generate images myself, and I couldn't find matching images online for "${imageTopic}". Try a different description.`
                            : `No matching images were found on Wikimedia Commons for "${imageTopic}". Try a different name or description.`;
                    }
                }
                const answerDisclaimer = asksForImages
                    ? 'Online image credits and license details are provided with each result.'
                    : aiResponseDisclaimer;
                addAiMessage('Synergy AI', answer, 'bot', {
                    scrollToBottom: !isAdvanced,
                    images: displayedImages,
                    disclaimer: answerDisclaimer,
                    resourceQuery: submittedQuestion
                });
                persistAiMessage('bot', answer, answerDisclaimer, displayedImages, submittedQuestion);
            } catch (error) {
                console.error('AI answer failed', error);

                if (requestToken === aiRequestToken) {
                    removeAiLoadingMessage(loadingMessage);
                    const errorAnswer = 'Sorry, I could not prepare that answer right now. Please try again with a simpler question.';
                    addAiMessage('Synergy AI', errorAnswer, 'bot', { resourceQuery: submittedQuestion });
                    persistAiMessage('bot', errorAnswer, '', [], submittedQuestion);
                }
            } finally {
                if (requestToken === aiRequestToken) {
                    setAiFormBusy(false);
                }
            }
        };


        const blockedSexualQueryRegexes = [
            // English explicit + common variants
            /\bsex\b/i,
            /\bsexual\b/i,
            /\bintercourse\b/i,
            /\bmake\s*love\b/i,
            /\bfuck\b/i,
            /\bfucked\b/i,
            /\bfucking\b/i,
            /\bmotherfucker\b/i,
            /\bshit\b/i,
            // Obfuscations (basic leetspeak-ish patterns)
            /f\s*u\s*c\s*k/i,
            /s\s*e\s*x/i,
            // Anatomy/explicit terms (generic blocking)
            /\bpenis\b/i,
            /\btesticles\b/i,
            /\bclitoris\b/i,
            /\bvagina\b/i,
            /\bboobs\b/i,
            /\bbreasts\b/i,
            /\bnudes\b/i,
            /\bnsfw\b/i,
            // Sexual acts (generic)
            /\bblow\s*job\b/i,
            /\bhandjob\b/i,
            /\bjerk\s*off\b/i,
            /\bhot\s*sex\b/i,       
            /\bpussy\b/i,
            /\bdick\b/i,
            /\bass\b/i,
            /\bcock\b/i,
            /\bslut\b/i,
            /\bwhore\b/i,
            /\bfag\b/i, 
            /\bcunt\b/i,
             // Add more patterns as needed
            /\bprostitute\b/i,
            /\bporno\b/i,
            /\bpornography\b/i,
            /\bporono\b/i,
            /\bporn\b/i,
            /\bxxx\b/i,
            /\badult\b/i,
            /\berotic\b/i,
            /\bnaked\b/i,
            /\bsex\s*worker\b/i,
            /\bescort\b/i,
            /\bstripper\b/i,
            /\bbhenchod\b/i,  
            /\blulla\b/i,
            /\bgandu\b/i,
            /\bchutiya\b/i,
            /\bpillu\b/i,
            /\bchod\b/i,
            /\bmadarchod\b/i,
            /\btatti\b/i,
            /\bgand\b/i,
            /\bgandmar\b/i,
             // Add more Hindi/Indian language explicit terms as needed
             /\bchoda\b/i,
             /\bchodi\b/i,
             /\bchoddi\b/i,
             /\bchudai\b/i,
             /\bmuth\b/i,
             /\bmuthai\b/i,
             /\bchus\b/i,
             /\bpronography\b/i,
             /\bsexually explicit\b/i,
             /\badult content\b/i,
             /\bsexual content\b/i,
             /\bchatur\b/i,
             /\bchaturbhuj\b/i,
             /\bchaturbhuj\b/i,
             /\bbhosadi\b/i,
             /\bbhosadiwala\b/i,
             /\bbhosadiwale\b/i,
             /\bbhosadiwalon\b/i,
             /\bbhosadiwal\b/i,
             /\bbhosadiwale\b/i,
             /\bchatu\b\b/i,
             /\bchatur\b/i,
             /\bchaturbhuj\b/i,
             /\bhutiya\b/i,
             /\bhutiyapa\b/i,
            /\bhutiyap\b/i,
            /\bprono\b/i,
            /\bbhenchodd\b/i,
            /\bchut\b/i,
            /\bchutt\b/i,
            /\blust\b/i,
            /\bsexeducation\b/i,
            /\bluststories\b/i,
            /\blust stories\b/i,
        
        ];

        const normalizeUserQuery = (q) => {
            let s = (q || '').toString();
            // Normalize common unicode/hidden characters and whitespace for consistent blocking
            s = s.replace(/\u200B|\u200C|\u200D|\uFEFF/g, ''); // zero-width chars
            s = s.replace(/\s+/g, ' ').trim();
            return s.toLowerCase();
        };

        const isBlockedQuery = (q) => {
            const s = normalizeUserQuery(q);
            if (!s.trim()) return false;
            return blockedSexualQueryRegexes.some(rx => rx.test(s));
        };


        const addAiWarning = (text) => {
            addAiMessage('Synergy AI', text, 'bot');
        };

        const updateAdvancedModeUi = () => {
            aiForm.classList.toggle('is-advanced', advancedModeEnabled);

            if (aiAdvancedModeButton) {
                aiAdvancedModeButton.classList.toggle('is-active', advancedModeEnabled);
                aiAdvancedModeButton.setAttribute('aria-pressed', String(advancedModeEnabled));
                aiAdvancedModeButton.title = advancedModeEnabled ? 'Think harder is on' : 'Think harder';
                aiAdvancedModeButton.setAttribute('aria-label', 'Think harder');
                const check = aiAdvancedModeButton.querySelector('.ai-tools-menu-check');
                if (check) check.textContent = advancedModeEnabled ? 'check' : '';
            }

            aiInput.placeholder = advancedModeEnabled ? 'Search Deeply... ' : 'Type Anything..';

        };

        aiForm.addEventListener('submit', event => {
            event.preventDefault();
            askAi(aiInput.value, pendingAiImages.slice());
        });


        aiPrompts.forEach(prompt => {
            prompt.addEventListener('click', () => {
                askAi(prompt.dataset.question || prompt.textContent);
            });
        });

        if (aiNewChatButton) {
            aiNewChatButton.addEventListener('click', resetAiChat);
        }

        if (aiNewChatInlineButton) {
            aiNewChatInlineButton.addEventListener('click', resetAiChat);
        }

        if (aiHistoryToggle) {
            aiHistoryToggle.addEventListener('click', () => {
                setAiHistoryOpen(Boolean(aiHistoryPanel && aiHistoryPanel.hidden));
            });
        }

        if (aiHistoryClose) {
            aiHistoryClose.addEventListener('click', () => setAiHistoryOpen(false));
        }

        if (aiHistoryList) {
            aiHistoryList.addEventListener('click', event => {
                const target = event.target instanceof Element ? event.target : null;
                const deleteButton = target && target.closest('[data-ai-history-delete]');
                if (deleteButton) {
                    deleteAiConversation(deleteButton.dataset.aiHistoryDelete);
                    return;
                }

                const openButton = target && target.closest('[data-ai-history-id]');
                if (openButton) {
                    openAiConversation(openButton.dataset.aiHistoryId);
                }
            });
        }

        if (aiAdvancedModeButton) {
            aiAdvancedModeButton.addEventListener('click', event => {
                event.preventDefault();
                advancedModeEnabled = !advancedModeEnabled;
                safeStorageSet('pratapAiAdvancedMode', String(advancedModeEnabled));
                updateAdvancedModeUi();
            });
        }

        // Voice search functionality
        const voiceSearchBtn = document.getElementById('voice-search-btn');

        if (voiceSearchBtn) {
            voiceSearchBtn.addEventListener('click', event => {
                event.preventDefault();
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                
                if (!SpeechRecognition) {
                    alert('Voice search is not supported in your browser. Please use Chrome, Edge, or Safari.');
                    return;
                }

                const recognition = new SpeechRecognition();
                recognition.lang = 'en-US';
                recognition.continuous = false;
                recognition.interimResults = false;

                voiceSearchBtn.disabled = true;

                recognition.onresult = event => {
                    let transcript = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        transcript += event.results[i][0].transcript;
                    }

                    const cleanTranscript = (transcript || '').trim();
                    if (cleanTranscript) {
                        if (isBlockedQuery(cleanTranscript)) {
                            addAiWarning('Sorry, this site only supports educational/history questions . Please don\'t use these kind of slangs or explicit terms here.');
                        } else {
                            askAi(cleanTranscript);
                            aiInput.focus();
                        }

                    }

                    voiceSearchBtn.disabled = false;
                };

                recognition.onerror = event => {
                    console.error('Speech recognition error', event.error);
                    voiceSearchBtn.disabled = false;
                };

                recognition.onend = () => {
                    voiceSearchBtn.disabled = false;
                };

                recognition.start();
            });
        }

        updateAdvancedModeUi();
        aiConversations = loadAiConversations();
        resetAiChat();
    }

    const contactForm = document.querySelector('.contact-form');
    const contactTribute = document.getElementById('contact-tribute');

    if (contactForm && contactTribute) {
        const contactSubmitButton = contactForm.querySelector('button[type="button"]');
        const contactName = contactForm.querySelector('#name');
        const contactEmail = contactForm.querySelector('#email');
        const contactMessage = contactForm.querySelector('#message');
        const originalSubmitText = contactSubmitButton ? contactSubmitButton.textContent : '';
        const prefersReducedMotion = mediaMatches('(prefers-reduced-motion: reduce)');
        const isSmallScreen = mediaMatches('(max-width: 760px)');
        const tributeImage = contactTribute.querySelector('.tribute-image');
        const contactRecipient = 'infomaharanapratap0@gmail.com';

        const buildContactMailUrl = () => {
            const name = contactName ? contactName.value.trim().replace(/[\r\n]+/g, ' ') : '';
            const email = contactEmail ? contactEmail.value.trim().replace(/[\r\n]+/g, '') : '';
            const message = contactMessage ? contactMessage.value.trim() : '';
            const parameters = new URLSearchParams({
                subject: `Website message from ${name}`,
                body: `Name: ${name}\nReply email: ${email}\n\nMessage:\n${message}`
            });

            return `mailto:${contactRecipient}?${parameters.toString()}`;
        };

        [contactName, contactEmail, contactMessage].forEach(field => {
            if (!field) return;
            field.addEventListener('input', () => field.setCustomValidity(''));
        });

        if (tributeImage && typeof tributeImage.decode === 'function') {
            tributeImage.decode().catch(() => {});
        }

        const composeContactEmail = () => {
            if (contactForm.dataset.tributeReady === 'true') {
                return;
            }

            if (contactName && !contactName.value.trim()) {
                contactName.setCustomValidity('Please enter your name.');
                contactName.reportValidity();
                return;
            }

            if (contactEmail && !contactEmail.checkValidity()) {
                contactEmail.reportValidity();
                return;
            }

            if (contactMessage && !contactMessage.value.trim()) {
                contactMessage.setCustomValidity('Please enter a message.');
                contactMessage.reportValidity();
                return;
            }

            contactForm.dataset.tributeReady = 'true';
            contactTribute.hidden = false;

            window.requestAnimationFrame(() => {
                contactTribute.classList.add('is-visible');

                try {
                    contactTribute.focus({ preventScroll: true });
                } catch (error) {
                    contactTribute.focus();
                }

                contactTribute.scrollIntoView({
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    block: isSmallScreen ? 'center' : 'nearest'
                });
            });

            if (contactSubmitButton) {
                contactSubmitButton.disabled = true;
                contactSubmitButton.textContent = 'Opening Email...';
            }

            window.setTimeout(() => {
                window.location.href = buildContactMailUrl();

                window.setTimeout(() => {
                    contactForm.dataset.tributeReady = 'false';

                    if (contactSubmitButton) {
                        contactSubmitButton.disabled = false;
                        contactSubmitButton.textContent = originalSubmitText;
                    }
                }, 1200);
            }, prefersReducedMotion ? 650 : (isSmallScreen ? 2100 : 1300));
        };

        if (contactSubmitButton) {
            contactSubmitButton.addEventListener('click', composeContactEmail);
        }

        contactForm.addEventListener('keydown', event => {
            if (event.key === 'Enter' && event.target !== contactMessage) {
                event.preventDefault();
                composeContactEmail();
            }
        });
    }

    const galleryWindow = document.querySelector('.gallery-window');
    const prevGallery = document.querySelector('.gallery-prev');
    const nextGallery = document.querySelector('.gallery-next');

    if (galleryWindow && prevGallery && nextGallery) {
        const scrollStep = Math.max(320, galleryWindow.offsetWidth * 0.8);
        const shouldAutoScroll = !mediaMatches('(hover: none), (pointer: coarse)');

        const scrollByAmount = (amount) => {
            galleryWindow.scrollBy({ left: amount, behavior: 'smooth' });
        };

        let autoScrollTimer = null;

        const pauseAutoScroll = () => clearInterval(autoScrollTimer);
        const resumeAutoScroll = () => {
            if (!shouldAutoScroll) return;
            clearInterval(autoScrollTimer);
            autoScrollTimer = setInterval(() => {
                if (galleryWindow.scrollLeft + galleryWindow.clientWidth >= galleryWindow.scrollWidth - 10) {
                    galleryWindow.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    scrollByAmount(scrollStep);
                }
            }, 3000);
        };

        resumeAutoScroll();

        galleryWindow.addEventListener('mouseenter', pauseAutoScroll);
        galleryWindow.addEventListener('mouseleave', resumeAutoScroll);
        galleryWindow.addEventListener('touchstart', pauseAutoScroll);
        galleryWindow.addEventListener('touchend', resumeAutoScroll);

        prevGallery.addEventListener('click', () => {
            pauseAutoScroll();
            scrollByAmount(-scrollStep);
            resumeAutoScroll();
        });

        nextGallery.addEventListener('click', () => {
            pauseAutoScroll();
            scrollByAmount(scrollStep);
            resumeAutoScroll();
        });
    }

    const galleryImages = document.querySelectorAll('.scroll-gallery .scroll-item img, .home-scroll-gallery .home-scroll-item img');

    if (galleryImages.length || aiWindow) {
        const lightbox = document.createElement('div');
        lightbox.className = 'gallery-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', 'Full size image preview');
        lightbox.setAttribute('aria-hidden', 'true');
        lightbox.innerHTML = `
            <button type="button" class="gallery-lightbox-close" aria-label="Close image preview">&times;</button>
            <figure class="gallery-lightbox-figure">
                <img class="gallery-lightbox-image" src="" alt="">
                <figcaption class="gallery-lightbox-caption"></figcaption>
                <div class="gallery-lightbox-actions">
                    <button type="button" class="gallery-lightbox-download">Download with watermark</button>
                    <a class="gallery-lightbox-source" href="" target="_blank" rel="noopener noreferrer" hidden>Source &amp; license</a>
                    <span class="gallery-lightbox-download-status" role="status" aria-live="polite"></span>
                </div>
            </figure>
        `;
        document.body.appendChild(lightbox);

        const lightboxImage = lightbox.querySelector('.gallery-lightbox-image');
        const lightboxCaption = lightbox.querySelector('.gallery-lightbox-caption');
        const lightboxClose = lightbox.querySelector('.gallery-lightbox-close');
        const lightboxDownload = lightbox.querySelector('.gallery-lightbox-download');
        const lightboxSource = lightbox.querySelector('.gallery-lightbox-source');
        const lightboxDownloadStatus = lightbox.querySelector('.gallery-lightbox-download-status');
        let focusedBeforeLightbox = null;

        const closeLightbox = () => {
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('lightbox-open');
            lightboxImage.removeAttribute('src');
            lightboxSource.removeAttribute('href');
            lightboxSource.hidden = true;
            lightboxDownload.hidden = false;
            lightboxDownloadStatus.textContent = '';

            if (focusedBeforeLightbox) {
                focusedBeforeLightbox.focus();
                focusedBeforeLightbox = null;
            }
        };

        const openLightbox = (image) => {
            focusedBeforeLightbox = document.activeElement;
            const caption = image.closest('.ai-image-card')?.querySelector('figcaption')?.textContent.trim()
                || image.closest('.scroll-item, .home-scroll-item')?.querySelector('p')?.textContent.trim()
                || image.alt
                || 'Gallery image';

            lightboxImage.src = image.dataset.fullSrc && isAllowedAiImageSource(image.dataset.fullSrc)
                ? image.dataset.fullSrc
                : image.currentSrc || image.src;
            lightboxImage.alt = image.alt || caption;
            lightboxCaption.textContent = caption;
            const sourceUrl = image.dataset.lightboxSource;
            if (sourceUrl && isAllowedCommonsSourcePage(sourceUrl)) {
                lightboxSource.href = sourceUrl;
                lightboxSource.hidden = false;
                lightboxDownload.hidden = true;
            } else {
                lightboxSource.removeAttribute('href');
                lightboxSource.hidden = true;
                lightboxDownload.hidden = false;
            }
            lightboxDownloadStatus.textContent = '';
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('lightbox-open');
            lightboxClose.focus();
        };

        lightboxDownload.addEventListener('click', async () => {
            if (lightboxDownload.disabled) return;

            lightboxDownload.disabled = true;
            lightboxDownloadStatus.textContent = 'Preparing download…';

            try {
                await lightboxImage.decode();
                const canvas = document.createElement('canvas');
                canvas.width = lightboxImage.naturalWidth;
                canvas.height = lightboxImage.naturalHeight;

                const context = canvas.getContext('2d');
                if (!context) {
                    throw new Error('Image export is not supported by this browser.');
                }

                context.drawImage(lightboxImage, 0, 0);

                const watermarkLines = ['MAHARANA PRATAP', '© RD-2304', 'rd-2304.github.io'];
                const fontSize = Math.max(16, Math.round(canvas.width * 0.025));
                const lineHeight = fontSize * 1.35;
                const padding = fontSize * 0.7;
                context.font = `bold ${fontSize}px sans-serif`;
                const textWidth = Math.max(...watermarkLines.map(line => context.measureText(line).width));
                const boxWidth = textWidth + padding * 2;
                const boxHeight = lineHeight * watermarkLines.length + padding * 2;
                const left = canvas.width - boxWidth - padding;
                const top = canvas.height - boxHeight - padding;

                context.fillStyle = 'rgba(0, 0, 0, 0.55)';
                context.fillRect(left, top, boxWidth, boxHeight);
                context.fillStyle = 'rgba(255, 255, 255, 0.82)';
                watermarkLines.forEach((line, index) => {
                    context.fillText(line, left + padding, top + padding + fontSize + index * lineHeight);
                });

                const watermarkedImage = await new Promise((resolve, reject) => {
                    canvas.toBlob(blob => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('The watermarked image could not be created.'));
                        }
                    }, 'image/png');
                });

                const downloadUrl = URL.createObjectURL(watermarkedImage);
                const downloadLink = document.createElement('a');
                const imageName = new URL(lightboxImage.src).pathname.split('/').pop()?.replace(/\.[^.]+$/, '') || 'gallery-image';
                downloadLink.href = downloadUrl;
                downloadLink.download = `${imageName}-watermarked.png`;
                downloadLink.click();
                window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
                lightboxDownloadStatus.textContent = 'Watermarked image downloaded.';
            } catch (error) {
                console.error('Unable to create watermarked gallery download:', error);
                lightboxDownloadStatus.textContent = error instanceof Error
                    ? error.message
                    : 'Unable to create the watermarked image.';
            } finally {
                lightboxDownload.disabled = false;
            }
        });

        galleryImages.forEach(image => {
            image.classList.add('gallery-open-image');
            image.setAttribute('tabindex', '0');
            image.setAttribute('role', 'button');
            image.setAttribute('aria-label', `Open ${image.alt || 'gallery image'} in full view`);

            image.addEventListener('click', () => openLightbox(image));
            image.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openLightbox(image);
                }
            });
        });

        if (aiWindow) {
            aiWindow.addEventListener('click', event => {
                const image = event.target instanceof Element
                    ? event.target.closest('.ai-image-card img')
                    : null;
                if (image instanceof HTMLImageElement) openLightbox(image);
            });

            aiWindow.addEventListener('keydown', event => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                const image = event.target instanceof HTMLImageElement &&
                    event.target.matches('.ai-image-card img')
                    ? event.target
                    : null;
                if (!image) return;
                event.preventDefault();
                openLightbox(image);
            });
        }

        lightboxClose.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            closeLightbox();
        });
        lightbox.addEventListener('click', event => {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
                closeLightbox();
            }
        });
    }

    // Show upcoming events on button click
    const showOtherBtn = document.getElementById('show-other-events');
    if (showOtherBtn) {
        showOtherBtn.addEventListener('click', () => {
            const upcomingSection = document.getElementById('upcoming-events');
            if (upcomingSection) upcomingSection.classList.add('show');
            showOtherBtn.style.display = 'none'; // Hide button after click
        });
    }

    const learnMoreButton = document.getElementById('learnmore');
    if (learnMoreButton) {
        learnMoreButton.addEventListener('click', toggleContent);
    }

    document.querySelectorAll('.state-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            showStateInfo(tab.dataset.state);
        });
    });

    // Toggle event details on Learn More click
    const eventLinks = document.querySelectorAll('.event-link');
    eventLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const details = link.nextElementSibling;
            if (details && details.classList.contains('event-details')) {
                details.style.display = details.style.display === 'none' ? 'block' : 'none';
            }
        });
    });

    // Language switcher
    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
        languageSelect.addEventListener('change', (e) => {
            const lang = e.target.value;
            const elements = document.querySelectorAll('[data-lang-en]');
            elements.forEach(el => {
                const text = el.getAttribute(`data-lang-${lang}`);
                if (text) el.textContent = text;
            });
        });
    }

    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        const toggleBackToTop = () => {
            backToTopBtn.classList.toggle('show', window.scrollY > 240);
        };

        window.addEventListener('scroll', toggleBackToTop, { passive: true });
        toggleBackToTop();

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});




function toggleContent() {
    var content = document.getElementById("extraContent");
    var btnText = document.getElementById("learnmore");

    if (!content || !btnText) {
        return;
    }

    if (content.style.display === "none" || content.style.display === "") {
        content.style.display = "block";
        btnText.textContent = "show less";
        showStateInfo("haryana");
    } else {
        content.style.display = "none";
        btnText.textContent = "learn more";
    }
}

function showStateInfo(stateName) {
    var statePanels = document.querySelectorAll(".state-info");
    var stateTabs = document.querySelectorAll(".state-tab");

    statePanels.forEach(function(panel) {
        panel.classList.toggle("active", panel.id === stateName + "-info");
    });

    stateTabs.forEach(function(tab) {
        var isActive = tab.getAttribute("data-state") === stateName;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
}

function initVisitorPresence() {
    const visitorList = document.getElementById('visitor-list');
    const visitorCount = document.getElementById('visitor-count');

    const visitorsKey = 'maharanaVisitorPresence';
    const visitorIdKey = 'maharanaVisitorId';
    const activeWindow = 3 * 60 * 1000;
    const heartbeatInterval = 30 * 1000;
    const visitorId = safeStorageGet(visitorIdKey, 'sessionStorage') || `visitor-${Math.random().toString(36).slice(2, 8)}`;
    safeStorageSet(visitorIdKey, visitorId, 'sessionStorage');

    const readVisitors = () => {
        try {
            const visitors = JSON.parse(safeStorageGet(visitorsKey) || '[]');
            return Array.isArray(visitors) ? visitors : [];
        } catch (error) {
            return [];
        }
    };

    const writeVisitors = (visitors) => safeStorageSet(visitorsKey, JSON.stringify(visitors));

    const renderVisitors = () => {
        const cutoff = Date.now() - activeWindow;
        const visitors = readVisitors()
            .filter(visitor => visitor && typeof visitor.id === 'string'
                && visitor.id.length <= 64
                && Number.isFinite(visitor.lastSeen)
                && visitor.lastSeen > cutoff)
            .slice(0, 100);
        const currentVisitor = visitors.find(visitor => visitor.id === visitorId);
        if (!currentVisitor) {
            visitors.push({ id: visitorId, lastSeen: Date.now() });
        }
        writeVisitors(visitors);

        if (!visitorList || !visitorCount) return;

        visitorCount.textContent = String(visitors.length);
        const visitorItems = document.createDocumentFragment();

        visitors
            .sort((first, second) => second.lastSeen - first.lastSeen)
            .forEach(visitor => {
                const isCurrent = visitor.id === visitorId;
                const label = isCurrent ? 'You, browsing now' : `Visitor ${visitor.id.slice(-4).toUpperCase()}`;
                const initial = isCurrent ? 'Y' : 'V';
                const item = document.createElement('div');
                const avatar = document.createElement('span');
                const text = document.createElement('span');
                const name = document.createElement('strong');
                const time = document.createElement('span');

                item.className = 'visitor-list__item';
                avatar.className = 'visitor-list__avatar';
                avatar.setAttribute('aria-hidden', 'true');
                avatar.textContent = initial;
                name.className = 'visitor-list__name';
                name.textContent = label;
                time.className = 'visitor-list__time';
                time.textContent = 'Active just now';
                text.append(name, time);
                item.append(avatar, text);
                visitorItems.appendChild(item);
            });

        visitorList.replaceChildren(visitorItems);
    };

    renderVisitors();
    window.setInterval(renderVisitors, heartbeatInterval);
    window.addEventListener('storage', renderVisitors);
}

document.addEventListener('DOMContentLoaded', initVisitorPresence);
