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
                            <div class="ai-history-header-actions">
                                <button type="button" id="ai-history-clear" class="ai-history-clear" aria-label="Clear all saved chats and reset the current chat" title="Clear all saved chats" disabled><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 7h15m-13.25 0 .8 11.2a2 2 0 0 0 2 1.8h5.9a2 2 0 0 0 2-1.8L17.75 7M9 7V4.75h6V7m-5 3.25v6.5m4-6.5v6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Clear all</span></button>
                                <button type="button" id="ai-history-close" class="ai-history-close" aria-label="Close chat history" title="Close history"><span class="material-icons" aria-hidden="true">close</span></button>
                            </div>
                        </div>
                        <p id="ai-history-status" class="ai-history-status" role="status" aria-live="polite"></p>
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
    const aiHistoryClear = document.getElementById('ai-history-clear');
    const aiHistoryStatus = document.getElementById('ai-history-status');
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
                    window.alert('The image uploading feature is not supported right now.');
                    return;
                }
                if (actionButton.dataset.aiAction === 'camera') {
                    window.alert('The camera feature is not supported right now.');
                    return;
                }
                if (actionButton.dataset.aiAction === 'files') {
                    window.alert('Files uploading feature is not supported right now.');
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
                                    suggestAdvanced: message.role === 'bot' && message.suggestAdvanced === true,
                                    poemChoices: message.role === 'bot' && Array.isArray(message.poemChoices)
                                        ? message.poemChoices.filter(title => typeof title === 'string' && title.length <= 120).slice(0, 27)
                                        : [],
                                    references: message.role === 'bot' && Array.isArray(message.references)
                                        ? message.references.map(sanitizeAiReference).filter(Boolean).slice(0, 8)
                                        : [],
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
            if (aiHistoryClear) aiHistoryClear.disabled = aiConversations.length === 0;
            if (aiHistoryStatus && aiConversations.length > 0) aiHistoryStatus.textContent = '';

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

        const persistAiMessage = (role, content, disclaimer = '', images = [], resourceQuery = '', suggestAdvanced = false, poemChoices = [], references = []) => {
            const conversation = aiConversations.find(item => item.id === currentConversationId);
            if (!conversation) return;

            conversation.messages.push({ role, content, disclaimer, images, resourceQuery, suggestAdvanced, poemChoices, references });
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
        const aiResponseDisclaimer = 'Online results can be incomplete or inaccurate. Please verify important details independently.';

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

        let finishAiTyping = null;

        const stopAiTyping = () => {
            if (finishAiTyping) finishAiTyping();
        };

        const animateAiAnswer = (message, copy, fullText, onFinish = null) => {
            if (mediaMatches('(prefers-reduced-motion: reduce)') || !fullText ||
                typeof window.requestAnimationFrame !== 'function') {
                if (onFinish) onFinish();
                return;
            }

            const accessibleText = document.createElement('span');
            accessibleText.className = 'sr-only';
            accessibleText.textContent = fullText;
            copy.before(accessibleText);
            copy.setAttribute('aria-hidden', 'true');
            copy.textContent = '';
            copy.classList.add('is-typing');
            const supportingContent = [...message.querySelectorAll('.ai-text-credits, .ai-references, .ai-image-results, .ai-poem-choices, .ai-advanced-hint, .ai-answer-disclaimer')];
            supportingContent.forEach(element => { element.hidden = true; });

            const segments = typeof Intl.Segmenter === 'function'
                ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(fullText), part => part.segment)
                : Array.from(fullText);
            const duration = Math.min(10000, Math.max(900, segments.length * 12));
            let frame = 0;
            let startedAt = null;
            let followOutput = true;
            let previousScrollTop = aiWindow.scrollTop;
            let previousTouchY = null;
            const isAtBottom = () => aiWindow.scrollHeight - aiWindow.scrollTop - aiWindow.clientHeight <= 3;
            const onScroll = () => {
                const current = aiWindow.scrollTop;
                if (current < previousScrollTop - 1) followOutput = false;
                else if (current > previousScrollTop + 1 && isAtBottom()) followOutput = true;
                previousScrollTop = current;
            };
            const onWheel = event => {
                if (event.deltaY < 0) followOutput = false;
                else if (event.deltaY > 0 && isAtBottom()) followOutput = true;
            };
            const onTouchStart = event => {
                previousTouchY = event.touches[0]?.clientY ?? null;
            };
            const onTouchMove = event => {
                const currentY = event.touches[0]?.clientY;
                if (previousTouchY !== null && typeof currentY === 'number') {
                    if (currentY > previousTouchY + 2) followOutput = false;
                    else if (currentY < previousTouchY - 2 && isAtBottom()) followOutput = true;
                }
                previousTouchY = typeof currentY === 'number' ? currentY : null;
            };
            aiWindow.addEventListener('scroll', onScroll, { passive: true });
            aiWindow.addEventListener('wheel', onWheel, { passive: true });
            aiWindow.addEventListener('touchstart', onTouchStart, { passive: true });
            aiWindow.addEventListener('touchmove', onTouchMove, { passive: true });
            const finish = () => {
                if (frame) window.cancelAnimationFrame(frame);
                aiWindow.removeEventListener('scroll', onScroll);
                aiWindow.removeEventListener('wheel', onWheel);
                aiWindow.removeEventListener('touchstart', onTouchStart);
                aiWindow.removeEventListener('touchmove', onTouchMove);
                copy.textContent = fullText;
                copy.classList.remove('is-typing');
                if (onFinish) onFinish();
                supportingContent.forEach(element => { element.hidden = false; });
                if (finishAiTyping === finish) finishAiTyping = null;
            };
            finishAiTyping = finish;
            const tick = timestamp => {
                if (!message.isConnected) {
                    finish();
                    return;
                }
                if (startedAt === null) startedAt = timestamp;
                if (aiWindow.scrollTop < previousScrollTop - 1) followOutput = false;
                const progress = Math.min(1, (timestamp - startedAt) / duration);
                copy.textContent = segments.slice(0, Math.ceil(progress * segments.length)).join('');
                if (progress >= 1) {
                    finish();
                } else {
                    frame = window.requestAnimationFrame(tick);
                }
                if (followOutput) {
                    aiWindow.scrollTop = aiWindow.scrollHeight;
                    previousScrollTop = aiWindow.scrollTop;
                }
            };
            frame = window.requestAnimationFrame(tick);
        };

        const addAiMessage = (speaker, text, type, options = {}) => {
            const message = document.createElement('div');
            message.className = `ai-message ai-message-${type}`;

            const copy = document.createElement('p');
            copy.className = 'ai-message-content';
            const attribution = type === 'bot' ? text.match(/\n\nSource: ([^\n]+)$/) : null;
            const messageText = attribution ? text.slice(0, attribution.index) : text;
            const displayedText = type === 'bot' ? messageText
                .replace(/No matching images were found on Wikimedia Commons for "[^\n]*?"\. Try a different name or description\./g, 'No matching images were found. Try a different name or description.')
                .replace(/(?:from|on) Wikimedia Commons/gi, 'online') : messageText;
            copy.textContent = displayedText;

            const mathSections = type === 'bot'
                ? displayedText.match(/^([\s\S]+?)\n\nCalculation:\n([\s\S]+?)\n\nExplanation:\n([\s\S]+)$/)
                : null;
            const renderMathSections = () => {
                if (!mathSections) return;
                const makePart = (className, content) => {
                    const part = document.createElement('span');
                    part.className = className;
                    part.textContent = content;
                    return part;
                };
                const parts = [
                    makePart('ai-math-result', mathSections[1]),
                    makePart('ai-math-section-title', 'Step-by-Step Solution')
                ];
                const steps = [];
                mathSections[2].split('\n').forEach(line => {
                    if (/^\d+\.\s/.test(line) || steps.length === 0) steps.push(line);
                    else steps[steps.length - 1] += `\n${line}`;
                });
                steps.forEach(step => {
                    const headingMatch = step.match(/^(\d+\. [^\n]{1,80}:)\n([\s\S]+)$/);
                    if (!headingMatch) {
                        parts.push(makePart('ai-math-step', step));
                        return;
                    }
                    const section = document.createElement('span');
                    section.className = 'ai-math-step';
                    section.appendChild(makePart('ai-math-step-title', headingMatch[1]));
                    section.appendChild(makePart('ai-math-step-body', headingMatch[2]));
                    parts.push(section);
                });
                parts.push(makePart('ai-math-section-title', 'Explanation'));
                parts.push(makePart('ai-math-explanation', mathSections[3]));
                copy.replaceChildren(...parts);
                copy.classList.add('ai-math-content');
            };
            if (mathSections) renderMathSections();

            const heading = createAiMessageHeading(speaker);
            if (type === 'user') {
                const editButton = document.createElement('button');
                editButton.type = 'button';
                editButton.className = 'ai-edit-question';
                editButton.setAttribute('aria-label', 'Edit and resend this question');
                editButton.title = 'Edit question';
                const editIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                editIcon.setAttribute('viewBox', '0 0 24 24');
                editIcon.setAttribute('fill', 'none');
                editIcon.setAttribute('aria-hidden', 'true');
                const editPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                editPath.setAttribute('d', 'M13.75 5.75l4.5 4.5M4.75 19.25l3.65-.73L19 7.92a2.12 2.12 0 0 0-3-3L5.4 15.52l-.65 3.73Z');
                editPath.setAttribute('stroke', 'currentColor');
                editPath.setAttribute('stroke-width', '1.6');
                editPath.setAttribute('stroke-linecap', 'round');
                editPath.setAttribute('stroke-linejoin', 'round');
                editIcon.appendChild(editPath);
                editButton.appendChild(editIcon);
                heading.appendChild(editButton);

                editButton.addEventListener('click', () => {
                    if (message.querySelector('.ai-question-editor')) return;
                    const editor = document.createElement('form');
                    editor.className = 'ai-question-editor';
                    const input = document.createElement('textarea');
                    input.className = 'ai-question-edit-input';
                    input.setAttribute('aria-label', 'Edit your question');
                    input.value = text;
                    input.rows = 3;
                    const note = document.createElement('span');
                    note.className = 'ai-question-edit-note';
                    note.textContent = 'The edited question will be sent as a new message.';
                    const actions = document.createElement('div');
                    actions.className = 'ai-question-edit-actions';
                    const cancel = document.createElement('button');
                    cancel.type = 'button';
                    cancel.className = 'ai-question-edit-cancel';
                    cancel.textContent = 'Cancel';
                    const send = document.createElement('button');
                    send.type = 'submit';
                    send.className = 'ai-question-edit-send';
                    send.textContent = 'Send question';
                    actions.append(cancel, send);
                    editor.append(input, note, actions);
                    copy.hidden = true;
                    editButton.hidden = true;
                    copy.insertAdjacentElement('afterend', editor);
                    input.focus();
                    input.setSelectionRange(input.value.length, input.value.length);

                    const closeEditor = () => {
                        editor.remove();
                        copy.hidden = false;
                        editButton.hidden = false;
                    };
                    cancel.addEventListener('click', () => {
                        closeEditor();
                        editButton.focus();
                    });
                    input.addEventListener('keydown', event => {
                        if (event.key === 'Escape') {
                            event.stopPropagation();
                            closeEditor();
                            editButton.focus();
                        }
                    });
                    editor.addEventListener('submit', event => {
                        event.preventDefault();
                        const updatedQuestion = input.value.trim();
                        if (!updatedQuestion) {
                            input.focus();
                            return;
                        }
                        closeEditor();
                        askAi(updatedQuestion, Array.isArray(options.images) ? options.images.slice() : [], { preserveComposer: true });
                    });
                });
            }
            message.appendChild(heading);
            message.appendChild(copy);
            if (type === 'bot' && Array.isArray(options.poemChoices) && options.poemChoices.length) {
                const choices = document.createElement('div');
                choices.className = 'ai-poem-choices';
                choices.setAttribute('role', 'group');
                choices.setAttribute('aria-label', 'Poems and rhymes to choose from');
                options.poemChoices.forEach((title, index) => {
                    if (!kidsPoems.some(poem => poem.title === title)) return;
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'ai-poem-choice';
                    button.setAttribute('aria-label', `Read ${title}`);
                    const number = document.createElement('span');
                    number.className = 'ai-poem-choice-number';
                    number.setAttribute('aria-hidden', 'true');
                    number.textContent = String(index + 1).padStart(2, '0');
                    const label = document.createElement('span');
                    label.className = 'ai-poem-choice-title';
                    label.textContent = title;
                    button.append(number, label);
                    button.addEventListener('click', () => askAi(title, [], { preserveComposer: true }));
                    choices.appendChild(button);
                });
                if (choices.children.length) message.appendChild(choices);
            }
            // Wikipedia excerpts require their attribution and license to remain visible.
            if (attribution && /wikipedia|cc by-sa/i.test(attribution[1])) {
                const credits = document.createElement('details');
                credits.className = 'ai-text-credits';
                const summary = document.createElement('summary');
                summary.textContent = 'Text credits';
                const creditText = document.createElement('span');
                creditText.textContent = attribution[1];
                credits.append(summary, creditText);
                message.appendChild(credits);
            }
            const references = type === 'bot' && Array.isArray(options.references)
                ? options.references.map(sanitizeAiReference).filter(reference =>
                    reference && new URL(reference.url).hostname.toLowerCase() !== 'api.mathjs.org'
                ).slice(0, 8) : [];
            if (references.length) {
                const panel = document.createElement('details');
                panel.className = 'ai-references';
                const summary = document.createElement('summary');
                const hasBooks = references.some(reference => reference.kind === 'book');
                const hasWebsites = references.some(reference => reference.kind === 'web');
                summary.textContent = hasBooks && hasWebsites ? 'References and related books'
                    : hasBooks ? 'Related books' : 'References';
                const list = document.createElement('ul');
                references.forEach(reference => {
                    const item = document.createElement('li');
                    const link = document.createElement('a');
                    link.href = reference.url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.textContent = `${reference.kind === 'book' ? 'Book: ' : 'Website: '}${reference.label} (${new URL(reference.url).hostname})`;
                    item.appendChild(link);
                    list.appendChild(item);
                });
                panel.append(summary, list);
                if (references.some(reference => reference.kind === 'book')) {
                    const note = document.createElement('p');
                    note.className = 'ai-references-note';
                    note.textContent = 'Book links are catalog matches; the assistant has not read their full text.';
                    panel.appendChild(note);
                }
                message.appendChild(panel);
            }
            if (Array.isArray(options.images) && options.images.length > 0) {
                const imageGrid = document.createElement('div');
                imageGrid.className = 'ai-image-results';
                if (options.images.every(image => image.kind === 'person')) {
                    imageGrid.classList.add('is-person-portrait');
                }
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
            if (type === 'bot' && options.suggestAdvanced === true) {
                const hint = document.createElement('span');
                hint.className = 'ai-advanced-hint';
                hint.textContent = 'For a deeper answer, turn on Think harder in the + menu and ask again.';
                message.appendChild(hint);
            }
            if (options.disclaimer) {
                const disclaimer = document.createElement('span');
                disclaimer.className = 'ai-answer-disclaimer';
                disclaimer.textContent = options.disclaimer;
                message.appendChild(disclaimer);
            }
            aiWindow.appendChild(message);

            if (type === 'bot' && options.animate === true) {
                stopAiTyping();
                animateAiAnswer(message, copy, displayedText, mathSections ? renderMathSections : null);
            }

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
            eyebrow.textContent = 'SYNERGY AI · YOUR LEARNING SPACE';

            const title = document.createElement('h3');
            title.className = 'ai-welcome-title';
            title.textContent = 'What would you like to learn?';

            titleGroup.append(eyebrow, title);
            heading.append(mark, titleGroup);

            const copy = document.createElement('p');
            copy.className = 'ai-welcome-copy';
            copy.textContent = 'Explore history with Synergy AI.';

            const hint = document.createElement('span');
            hint.className = 'ai-welcome-hint';
            hint.textContent = 'For your privacy, avoid sharing sensitive information. Some questions use online services.';

            message.append(orbWrap, heading, copy, hint);
            aiWindow.appendChild(message);
            aiWindow.scrollTop = 0;
        };

        const addAiLoadingMessage = (label = 'Thinking') => {
            const message = document.createElement('div');
            message.className = 'ai-message ai-message-bot ai-message-loading';
            message.setAttribute('role', 'status');

            const text = document.createElement('span');
            text.className = 'ai-loading-label';
            text.textContent = label;

            const heading = createAiMessageHeading('Synergy AI');
            heading.classList.add('ai-loading-brand');
            heading.appendChild(text);
            message.appendChild(heading);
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

            stopAiTyping();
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
                        suggestAdvanced: message.suggestAdvanced,
                        poemChoices: message.poemChoices,
                        references: message.references,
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
                    return buildMathAnswer(`${left} ${operator} ${right}`, 'undefined', {
                        explanation: 'Division asks how many groups of the divisor fit into the dividend. Zero cannot be used as a divisor, because no number multiplied by zero can produce a non-zero dividend.'
                    });
                }

                result = left / right;
                label = 'division';
            }

            const roundedResult = Number.isInteger(result) ? String(result) : String(Number(result.toFixed(6)));
            return buildMathAnswer(`${left} ${operator} ${right}`, roundedResult, {
                explanation: `This is ${label}: use the two given numbers and apply the ${label} operation.`
            });
        };

        const fetchWikipediaTopic = async (question, detailed = false) => {
            if (typeof window.fetch !== 'function') return null;

            const query = question
                .replace(/[?!]+$/g, '')
                .replace(/\b(what happened (?:in|at|during)|please|can you|could you|would you|tell me|about|explain|describe|give me|show me|what is|what was|what are|who is|who was|where is|when was|why did|how did|how does|how is)\b/gi, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            if (query.length < 2) return null;

            const searchUrl = new URL('https://en.wikipedia.org/w/api.php');
            searchUrl.searchParams.set('action', 'query');
            searchUrl.searchParams.set('list', 'search');
            searchUrl.searchParams.set('srsearch', query);
            searchUrl.searchParams.set('srlimit', detailed ? '5' : '1');
            searchUrl.searchParams.set('format', 'json');
            searchUrl.searchParams.set('origin', '*');

            const searchData = await fetchAiSource(searchUrl);
            const candidates = searchData?.query?.search || [];
            const topicTerms = getQuestionTerms(question);
            const title = detailed && topicTerms.length
                ? candidates.map((item, index) => ({
                    title: item.title,
                    index,
                    score: countMatchingTerms(topicTerms, item.title || '')
                })).filter(item => item.score > 0)
                    .sort((first, second) => second.score - first.score || first.index - second.index)[0]?.title
                : candidates[0]?.title;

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

            const extractData = await fetchAiSource(extractUrl);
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

        // These public APIs allow cross-origin requests. The visitor's query is sent
        // directly to the relevant provider; never interpret provider output as HTML.
        const fetchAiSource = async (url, format = 'json', timeoutMs = 8000) => {
            const controller = new AbortController();
            const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
            try {
                const response = await fetch(url.toString(), {
                    credentials: 'omit', signal: controller.signal, redirect: 'error'
                });
                if (response.status === 404) return null;
                if (!response.ok) {
                    const error = new Error(`Request failed (${response.status})`);
                    error.status = response.status;
                    throw error;
                }
                return format === 'text' ? await response.text() : await response.json();
            } finally {
                window.clearTimeout(timeout);
            }
        };

        const sanitizeAiReference = reference => {
            if (!reference || typeof reference.label !== 'string' || typeof reference.url !== 'string' || reference.url.length > 2048) return null;
            try {
                const url = new URL(reference.url);
                const host = url.hostname.toLowerCase().replace(/\.$/, '');
                if (url.protocol !== 'https:' || url.username || url.password || url.port ||
                    host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') ||
                    /^[\d.]+$/.test(host) || host.includes(':')) return null;
                const label = reference.label.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
                if (!label) return null;
                return { label, url: url.href, kind: reference.kind === 'book' ? 'book' : 'web' };
            } catch (error) {
                return null;
            }
        };

        const addAiReference = (references, reference) => {
            if (!Array.isArray(references) || references.length >= 8) return;
            const safe = sanitizeAiReference(reference);
            if (safe && !references.some(item => item.url === safe.url)) references.push(safe);
        };

        const addBookReference = (references, book) => {
            if (!book || typeof book.title !== 'string' || typeof book.key !== 'string' ||
                !/^\/(?:works\/OL\d+W|books\/OL\d+M)$/.test(book.key)) return;
            const author = Array.isArray(book.author_name) && typeof book.author_name[0] === 'string'
                ? ` — ${book.author_name[0]}` : '';
            addAiReference(references, { label: `${book.title}${author}`, url: `https://openlibrary.org${book.key}`, kind: 'book' });
        };

        // Use the conjugate to solve x + 1/x for numeric quadratic surds.
        const getSurdReciprocalAnswer = question => {
            if (question.length > 1000 || typeof BigInt !== 'function') return null;
            const normalized = question.trim().toLowerCase()
                .replace(/\[\[\d+\]\(https?:\/\/[^\s)]+\)\]/g, '')
                .replace(/\\{2}/g, '\\').replace(/\\[()[\]]/g, '')
                .replace(/\\/g, '').replace(/[{}]/g, character => character === '{' ? '(' : ')')
                .replace(/−/g, '-').replace(/\s+/g, '')
                .replace(/√(\d+)/g, 'sqrt($1)')
                .replace(/sqrt(\d+)/g, 'sqrt($1)')
                .replace(/frac\(1\)\(x\)/g, '1/x');
            const match = normalized.match(/^(?:if|let)x=(\d{1,25})([+-])(\d{0,25})\*?sqrt\((\d{1,25})\)[,;.]?(?:find(?:thevalueof)?|whatis(?:thevalueof)?|calculate|evaluate)x\+1\/x[?.!]*$/);
            if (!match) return null;
            const a = BigInt(match[1]);
            const b = BigInt(match[3] || '1');
            const d = BigInt(match[4]);
            if (d === 0n || b === 0n) return null;
            const sign = match[2] === '+' ? 1n : -1n;
            const norm = a * a - b * b * d;
            if (norm === 0n) return 'I cannot yet solve this special case reliably. Please try a different expression.';
            const original = `${a} ${sign === 1n ? '+' : '−'} ${b}√${d}`;
            const conjugate = `${a} ${sign === 1n ? '−' : '+'} ${b}√${d}`;
            let rational = a * (norm + 1n);
            let radical = sign * b * (norm - 1n);
            let denominator = norm;
            if (denominator < 0n) { rational = -rational; radical = -radical; denominator = -denominator; }
            const gcd = (first, second) => {
                first = first < 0n ? -first : first;
                second = second < 0n ? -second : second;
                while (second !== 0n) { const remainder = first % second; first = second; second = remainder; }
                return first;
            };
            const divisor = gcd(gcd(rational, radical), denominator);
            rational /= divisor;
            radical /= divisor;
            denominator /= divisor;
            let numerator = rational === 0n && radical !== 0n ? '' : `${rational}`;
            if (radical !== 0n) {
                const magnitude = radical < 0n ? -radical : radical;
                const term = `${magnitude === 1n ? '' : magnitude}√${d}`;
                numerator += numerator ? ` ${radical < 0n ? '−' : '+'} ${term}` : `${radical < 0n ? '−' : ''}${term}`;
            }
            const result = denominator === 1n ? numerator : `(${numerator}) / (${denominator})`;
            return `Answer: ${result}\n\nCalculation:\n1. Find the Conjugate:\n   x = ${original}, so its conjugate is ${conjugate}.\n2. Multiply the Conjugates:\n   (${original})(${conjugate}) = ${a}² − ${b}² × ${d} = ${norm}.\n3. Find the Reciprocal:\n   Multiply the numerator and denominator of 1/x by the conjugate:\n   1/x = (${conjugate}) / (${norm}).\n4. Add x and Its Reciprocal:\n   x + 1/x = (${original}) + (${conjugate}) / (${norm})\n   x + 1/x = ${result}\n\nExplanation:\nConjugates have opposite signs between the rational and square-root terms. Multiplying them removes the square root from the denominator. Using the exact result avoids rounding errors.`;
        };

        // Vieta's formulas and the cubic identity give the sum without finding roots.
        const getCubicRootCubesAnswer = question => {
            if (question.length > 600 || typeof BigInt !== 'function') return null;
            const normalized = question.toLowerCase()
                .replace(/²/g, '^2').replace(/³/g, '^3')
                .replace(/\^\{([23])\}/g, '^$1')
                .replace(/−/g, '-').replace(/\s+/g, '');
            const match = normalized.match(/^let(a),(b),(?:and)?(c)betherootsof(?:the)?(?:polynomial|equation)x\^3([+-]\d{0,30}x\^2)?([+-]\d{0,30}x)?([+-]\d{1,30})?=0[.,;]?(?:whatisthevalueof|find|calculate)(a\^3\+b\^3\+c\^3)[?.!]*$/);
            if (!match) return null;
            const coefficient = (term, suffix) => {
                if (!term) return 0n;
                const number = suffix ? term.slice(0, -suffix.length) : term;
                return BigInt(number === '+' ? '1' : number === '-' ? '-1' : number);
            };
            const p = coefficient(match[4], 'x^2');
            const q = coefficient(match[5], 'x');
            const r = coefficient(match[6], '');
            const s1 = -p;
            const product = -r;
            const square = s1 * s1;
            const inner = square - 3n * q;
            const right = s1 * inner;
            const tripleProduct = 3n * product;
            const s3 = right + tripleProduct;
            const check = p === -6n && q === 11n && r === -6n
                ? ' As a check, the polynomial factors as (x − 1)(x − 2)(x − 3), so 1³ + 2³ + 3³ = 36.'
                : '';
            return `Answer: ${s3}\n\nCalculation:\n1. Apply Vieta’s Formulas:\n   For x³ + px² + qx + r = 0, the roots satisfy:\n   a + b + c = −p = −(${p}) = ${s1}\n   ab + bc + ca = q = ${q}\n   abc = −r = −(${r}) = ${product}\n2. Use the Algebraic Identity:\n   a³ + b³ + c³ − 3abc = (a + b + c)[(a + b + c)² − 3(ab + bc + ca)]\n3. Substitute the Known Values:\n   a³ + b³ + c³ − 3(${product}) = (${s1})[(${s1})² − 3(${q})]\n   a³ + b³ + c³ − (${tripleProduct}) = (${s1})(${inner})\n   a³ + b³ + c³ − (${tripleProduct}) = ${right}\n4. Solve for a³ + b³ + c³:\n   a³ + b³ + c³ = ${right} + (${tripleProduct}) = ${s3}\n\nExplanation:\nVieta’s formulas connect the roots to the polynomial’s coefficients. The identity then combines those values to find the sum of cubes, even if the roots are repeated.${check}`;
        };

        // Recognize only the complete symmetry family; do not infer a solution
        // from a fragment of a larger expression.
        const getSymmetricTrigIntegralAnswer = question => {
            const expression = question.trim()
                .replace(/^(?:(?:please\s+)?(?:can|could) you\s+)?(?:please\s+)?(?:explain|solve|evaluate|calculate|integrate)(?:\s+(?:this|the)\s+(?:equation|integral|expression))?\s*:?\s*/i, '')
                .replace(/\\{2}/g, '\\')
                .replace(/\\[()[\]]/g, '')
                .replace(/\\(?:left|right)\b/g, '')
                .replace(/\\[,;! ]/g, '')
                .replace(/\\/g, '')
                .replace(/\{/g, '(').replace(/\}/g, ')')
                .replace(/\s+/g, '')
                .replace(/\^\((\d+)\)/g, '^$1')
                .replace(/(sin|cos)\(([a-z])\)/gi, '$1$2')
                .replace(/[?.!]+$/, '')
                .toLowerCase();
            const match = expression.match(/^int_?(?:\(0\)|0)\^(?:\(pi\/2\)|pi\/2)frac\(sin\^(\d+)([a-z])\)\(sin\^\1\2\+cos\^\1\2\)d\2$/);
            if (!match || !/[1-9]/.test(match[1])) return null;

            const power = match[1];
            const variable = match[2];
            const substitute = variable === 't' ? 'u' : 't';
            const integrand = `sin^${power}(${variable}) / (sin^${power}(${variable}) + cos^${power}(${variable}))`;
            return `Answer: π/4\n\nCalculation:\n1. Let I = ∫₀^(π/2) ${integrand} d${variable}.\n2. Substitute ${variable} = π/2 − ${substitute}. The limits reverse; reversing them back makes the integral run from 0 to π/2 again. Since sin(π/2 − ${substitute}) = cos(${substitute}) and cos(π/2 − ${substitute}) = sin(${substitute}),\n   I = ∫₀^(π/2) cos^${power}(${substitute}) / (cos^${power}(${substitute}) + sin^${power}(${substitute})) d${substitute}.\n3. Add the original and transformed integrals. Their denominators are the same and their numerators add to that denominator, so\n   2I = ∫₀^(π/2) 1 d${substitute} = π/2.\n4. Divide both sides by 2: I = π/4.\n\nExplanation:\nThe substitution swaps sine and cosine. At each point, the original fraction and its swapped version add to 1. This symmetry turns the difficult-looking integral into the area of a rectangle with height 1 and width π/2.`;
        };

        const isUnsupportedCalculusRequest = question =>
            /\\+int(?![a-z])|∫|\b(?:integral|integrate|derivative|differentiate|antiderivative)\b/i.test(question);

        const getMathExpression = question => {
            let expression = question.trim()
                .replace(/^(?:please\s+)?(?:(?:can|could) you\s+)?(?:calculate|evaluate|compute|solve|find(?: the value of)?|what(?:'s| is)(?: the value of)?)\s+/i, '')
                .replace(/[?=]\s*$/, '').trim();
            expression = expression.replace(/^(?:the\s+)?square root of\s+([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/i, 'sqrt($1)');
            expression = expression.replace(/\bmultiplied by\b|\btimes\b/gi, '*')
                .replace(/\bdivided by\b/gi, '/').replace(/\bplus\b/gi, '+')
                .replace(/\bminus\b/gi, '-').replace(/×/g, '*').replace(/÷/g, '/')
                .replace(/(\d|\))\s*x\s*(?=\d|\()/gi, '$1 * ');
            // Restrict the web service to ordinary numeric expressions and common functions.
            if (expression.length > 180 || !/\d/.test(expression) || /[^\d\s.+\-*/^%(),a-z]/i.test(expression)) return null;
            const words = expression.match(/[a-z]+/gi) || [];
            if (words.some(word => !/^(?:sqrt|sin|cos|tan|asin|acos|atan|log|log10|ln|abs|round|floor|ceil|pi|e|exp)$/i.test(word))) return null;
            if (!/[+*/^%()\-]/.test(expression)) return null;
            return expression;
        };

        const mathOperationLabels = {
            '+': 'addition',
            '-': 'subtraction',
            '*': 'multiplication',
            '/': 'division',
            '%': 'remainder',
            '^': 'exponentiation'
        };

        const mathOperationSymbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷',
            '%': '%',
            '^': '^'
        };

        const formatMathWorkingNumber = value => {
            if (!Number.isFinite(value)) return String(value);
            const rounded = Number(value.toPrecision(15));
            return Object.is(rounded, -0) ? '0' : String(rounded);
        };

        const getArithmeticWorking = (expression, answer) => {
            const tokens = [];
            const tokenPattern = /\s*(\d+(?:\.\d+)?|\.\d+|[()+\-*/^%])/y;
            let position = 0;

            while (position < expression.length) {
                tokenPattern.lastIndex = position;
                const match = tokenPattern.exec(expression);
                if (!match) return [];
                tokens.push(match[1]);
                position = tokenPattern.lastIndex;
            }

            let cursor = 0;
            const steps = [];
            const parseExpression = () => {
                let left = parseTerm();
                while (tokens[cursor] === '+' || tokens[cursor] === '-') {
                    const operator = tokens[cursor++];
                    const right = parseTerm();
                    if (!left || !right) return null;
                    const value = operator === '+' ? left.value + right.value : left.value - right.value;
                    if (!Number.isFinite(value)) return null;
                    const result = formatMathWorkingNumber(value);
                    steps.push({ left: left.display, operator, right: right.display, result });
                    left = { value, display: result };
                }
                return left;
            };
            const parseTerm = () => {
                let left = parseUnary();
                while (tokens[cursor] === '*' || tokens[cursor] === '/' || tokens[cursor] === '%') {
                    const operator = tokens[cursor++];
                    const right = parseUnary();
                    if (!left || !right || ((operator === '/' || operator === '%') && right.value === 0)) return null;
                    const value = operator === '*' ? left.value * right.value
                        : operator === '/' ? left.value / right.value : left.value % right.value;
                    if (!Number.isFinite(value)) return null;
                    const result = formatMathWorkingNumber(value);
                    steps.push({ left: left.display, operator, right: right.display, result });
                    left = { value, display: result };
                }
                return left;
            };
            const parseUnary = () => {
                if (tokens[cursor] === '+') {
                    cursor += 1;
                    return parseUnary();
                }
                if (tokens[cursor] === '-') {
                    cursor += 1;
                    const value = parseUnary();
                    if (!value) return null;
                    const result = formatMathWorkingNumber(-value.value);
                    steps.push({ left: value.display, operator: 'negate', result });
                    return { value: -value.value, display: result };
                }
                return parsePower();
            };
            const parsePower = () => {
                let left = parsePrimary();
                if (tokens[cursor] === '^') {
                    cursor += 1;
                    const right = parseUnary();
                    if (!left || !right) return null;
                    const value = left.value ** right.value;
                    if (!Number.isFinite(value)) return null;
                    const result = formatMathWorkingNumber(value);
                    steps.push({ left: left.display, operator: '^', right: right.display, result });
                    left = { value, display: result };
                }
                return left;
            };
            const parsePrimary = () => {
                if (tokens[cursor] === '(') {
                    cursor += 1;
                    const value = parseExpression();
                    if (!value || tokens[cursor] !== ')') return null;
                    cursor += 1;
                    return { value: value.value, display: value.display };
                }
                const token = tokens[cursor];
                if (!token || !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(token)) return null;
                cursor += 1;
                const value = Number(token);
                return Number.isFinite(value) ? { value, display: token } : null;
            };

            const parsed = parseExpression();
            if (!parsed || cursor !== tokens.length || steps.length === 0) return [];
            // Intermediate floating-point values can lose precision. Only show
            // these steps when every displayed value is a safe integer and the
            // independently calculated final result agrees with the answer.
            if (!Number.isSafeInteger(parsed.value) || String(parsed.value) !== String(answer) ||
                steps.some(step => !Number.isSafeInteger(Number(step.left)) ||
                    (step.right !== undefined && !Number.isSafeInteger(Number(step.right))) ||
                    !Number.isSafeInteger(Number(step.result)))) return [];
            return steps;
        };

        const getFunctionWorking = (expression, answer) => {
            const rootMatch = expression.match(/^sqrt\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*\)$/i);
            if (rootMatch) {
                const radicand = Number(rootMatch[1]);
                const numericAnswer = Number(answer);
                const isExactIntegerRoot = Number.isSafeInteger(numericAnswer) && Number.isSafeInteger(radicand) && numericAnswer * numericAnswer === radicand;
                return {
                    steps: isExactIntegerRoot
                        ? [`1. Find the number that multiplied by itself equals ${rootMatch[1]}: ${answer} × ${answer} = ${rootMatch[1]}.`]
                        : [`1. A square root is a number that squares to ${rootMatch[1]}.`, `2. Evaluating √${rootMatch[1]} gives ${answer}.`],
                    explanation: `A square root reverses squaring${isExactIntegerRoot ? `. Since ${answer} squared equals ${rootMatch[1]}, √${rootMatch[1]} is ${answer}.` : `; the displayed result may be rounded.`}`
                };
            }
            return null;
        };

        const buildMathAnswer = (expression, answer, options = {}) => {
            const answerText = String(answer).trim();
            const simple = options.exact ? expression.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*([+*/-])\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/) : null;
            const working = simple && answerText !== 'undefined'
                ? [{ left: simple[1], operator: simple[2], right: simple[3], result: answerText }]
                : getArithmeticWorking(expression, answerText);
            const functionWorking = working.length ? null : getFunctionWorking(expression, answerText);
            let calculation;
            let explanation = options.explanation || '';

            if (working.length) {
                calculation = working.map((step, index) => step.operator === 'negate'
                    ? `${index + 1}. Change the sign: −(${step.left}) = ${step.result}`
                    : `${index + 1}. ${step.left} ${mathOperationSymbols[step.operator]} ${step.right} = ${step.result}`
                ).join('\n');
                const finalOperation = working[working.length - 1];
                explanation = explanation || (working.length === 1
                    ? finalOperation.operator === 'negate'
                        ? `A leading minus sign changes a number to its opposite: ${answerText}.`
                        : `This is ${mathOperationLabels[finalOperation.operator]}. Apply that operation to the two numbers to get ${answerText}.`
                    : 'The expression follows the standard order of operations: parentheses and powers first, then multiplication or division, and finally addition or subtraction.');
            } else if (functionWorking) {
                calculation = functionWorking.steps.join('\n');
                explanation = explanation || functionWorking.explanation;
            } else if (answerText === 'undefined' && /\//.test(expression)) {
                calculation = '1. The divisor is 0.\n2. Division by zero is undefined.';
                explanation = explanation || 'A divisor tells us the size of each group. A group size of zero cannot be used in division.';
            } else {
                calculation = `Evaluate the expression: ${expression}.\nThe result is ${answerText}.`;
                explanation = explanation || 'A detailed breakdown is not available for this expression.';
            }

            return `${expression} = ${answerText}\n\nCalculation:\n${calculation}\n\nExplanation:\n${explanation}${options.approximate ? '\nDecimal results from the calculator may be rounded.' : ''}`;
        };

        // Evaluate simple decimal arithmetic exactly, even if the web service is unavailable.
        const getLocalArithmeticAnswer = expression => {
            const match = expression.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*([+*/-])\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/);
            if (!match || typeof BigInt !== 'function') return null;
            const parseDecimal = text => {
                const negative = text.startsWith('-');
                const unsigned = text.replace(/^[+-]/, '');
                const [whole, fraction = ''] = unsigned.split('.');
                const value = BigInt(`${whole || '0'}${fraction}`);
                return { value: negative ? -value : value, scale: fraction.length };
            };
            const formatDecimal = (value, scale) => {
                const negative = value < 0n;
                const digits = (negative ? -value : value).toString().padStart(scale + 1, '0');
                const whole = scale ? digits.slice(0, -scale) : digits;
                const fraction = scale ? digits.slice(-scale).replace(/0+$/, '') : '';
                return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`;
            };
            const left = parseDecimal(match[1]);
            const right = parseDecimal(match[3]);
            const operator = match[2];
            let value;
            let scale;
            if (operator === '+' || operator === '-') {
                scale = Math.max(left.scale, right.scale);
                const first = left.value * 10n ** BigInt(scale - left.scale);
                const second = right.value * 10n ** BigInt(scale - right.scale);
                value = operator === '+' ? first + second : first - second;
            } else if (operator === '*') {
                value = left.value * right.value;
                scale = left.scale + right.scale;
            } else {
                if (right.value === 0n) return buildMathAnswer(expression, 'undefined');
                let numerator = left.value * 10n ** BigInt(right.scale);
                let denominator = right.value * 10n ** BigInt(left.scale);
                if (denominator < 0n) { numerator = -numerator; denominator = -denominator; }
                let a = numerator < 0n ? -numerator : numerator;
                let b = denominator;
                while (b !== 0n) { const remainder = a % b; a = b; b = remainder; }
                numerator /= a;
                denominator /= a;
                let twos = 0;
                let fives = 0;
                while (denominator % 2n === 0n) { denominator /= 2n; twos++; }
                while (denominator % 5n === 0n) { denominator /= 5n; fives++; }
                if (denominator !== 1n) return null;
                scale = Math.max(twos, fives);
                if (scale > 180) return null;
                value = numerator * 2n ** BigInt(scale - twos) * 5n ** BigInt(scale - fives);
            }
            return buildMathAnswer(expression, formatDecimal(value, scale), { exact: true });
        };

        const lookupMath = async expression => {
            const url = new URL('https://api.mathjs.org/v4/');
            url.searchParams.set('expr', expression);
            const result = await fetchAiSource(url, 'text');
            if (!result || /^(?:error|syntaxerror|typeerror)/i.test(result.trim())) return null;
            return buildMathAnswer(expression, result.trim(), { approximate: /\d\.\d/.test(result) });
        };

        const getDictionaryWord = question => {
            const match = question.trim().match(/^(?:(?:define|definition of|meaning of|dictionary|look up|lookup)\s+|what does\s+|what(?:'s| is)\s+(?:(?:the|a)\s+)?(?:meaning|definition)\s+of\s+)(?:the word\s+)?["']?([a-z]+(?:[-'][a-z]+)*)["']?(?:\s+mean)?[?.!]*$/i);
            return match ? match[1] : null;
        };

        const lookupDictionary = async (word, references = null) => {
            const endpoint = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
            const data = await fetchAiSource(endpoint);
            if (!Array.isArray(data) || !data.length) return null;
            const entry = data[0];
            const meanings = (entry.meanings || []).flatMap(meaning =>
                (meaning.definitions || []).slice(0, 2).map(definition =>
                    `${meaning.partOfSpeech || 'meaning'}: ${definition.definition}${definition.example ? `\nExample: ${definition.example}` : ''}`)
            ).slice(0, 4);
            if (!meanings.length) return null;
            addAiReference(references, { label: `Free Dictionary: ${entry.word || word}`, url: endpoint, kind: 'web' });
            if (Array.isArray(entry.sourceUrls)) {
                entry.sourceUrls.slice(0, 2).forEach(url => addAiReference(references, { label: `Definition of ${entry.word || word}`, url, kind: 'web' }));
            }
            const license = entry.license?.name ? ` · ${entry.license.name}${entry.license.url ? ` (${entry.license.url})` : ''}` : '';
            const source = Array.isArray(entry.sourceUrls) && typeof entry.sourceUrls[0] === 'string' ? ` · ${entry.sourceUrls[0]}` : '';
            return `${entry.word || word}${entry.phonetic ? ` (${entry.phonetic})` : ''}\n\n${meanings.join('\n\n')}\n\nSource: Free Dictionary API${license}${source}`;
        };

        const getBookQuery = question => {
            if (!/\b(?:books?|novels?|authors?|isbn)\b/i.test(question)) return null;
            if (/\b(?:tell me about|explain|what is|describe|summary of)\s+(?:(?:the|a)\s+)?(?:book|novel)\b/i.test(question)) return null;
            return question.replace(/^(?:please\s+)?(?:(?:can|could|would)\s+you\s+)?/i, '')
                .replace(/^(?:who (?:wrote|is the author of)|author of)\s+(?:(?:the|a)\s+)?(?:book|novel)\s+/i, '')
                .replace(/^(?:find|search for|show me|give me|recommend(?: me)?|suggest(?: me)?|list|what are|tell me about)\s+/i, '')
                .replace(/^(?:what|which)\s+(?:are\s+)?(?=books?\b|novels?\b)/i, '')
                .replace(/\b(?:books?|novels?)\s+(?:about|on|by|titled|called)\s+/i, '')
                .replace(/^(?:books?|novels?)\s*/i, '').replace(/[?!]+$/, '').trim();
        };

        const lookupBooks = async (query, references = null) => {
            const url = new URL('https://openlibrary.org/search.json');
            url.searchParams.set('q', query);
            url.searchParams.set('fields', 'key,title,author_name,first_publish_year');
            url.searchParams.set('limit', '5');
            const data = await fetchAiSource(url);
            const queryTerms = normalizeTopicTitle(query).split(' ').filter(term => term.length >= 3 && !['the', 'and', 'for'].includes(term));
            const books = (Array.isArray(data?.docs) ? data.docs : []).filter(book => {
                if (!book || typeof book.title !== 'string' || !queryTerms.length) return false;
                const searchable = normalizeTopicTitle(`${book.title} ${(Array.isArray(book.author_name) ? book.author_name : []).join(' ')}`).split(' ');
                return queryTerms.every(term => searchable.includes(term));
            }).slice(0, 5);
            if (!books.length) return null;
            books.forEach(book => addBookReference(references, book));
            return `Book matches for “${query}”:\n\n${books.map((book, i) =>
                `${i + 1}. ${book.title}${Array.isArray(book.author_name) && book.author_name.length ? ` — ${book.author_name.slice(0, 3).join(', ')}` : ''}${book.first_publish_year ? ` (${book.first_publish_year})` : ''}`
            ).join('\n')}\n\nThese are catalog matches, not full books.\n\nSource: Open Library`;
        };

        const lookupDuckDuckGo = async question => {
            const url = new URL('https://api.duckduckgo.com/');
            url.searchParams.set('q', question);
            url.searchParams.set('format', 'json');
            url.searchParams.set('no_html', '1');
            url.searchParams.set('no_redirect', '1');
            url.searchParams.set('skip_disambig', '1');
            const data = await fetchAiSource(url);
            const answer = data?.AbstractText || data?.Answer || data?.Definition;
            if (typeof answer !== 'string' || !answer.trim()) return null;
            const source = data.AbstractText ? data.AbstractSource : data.Answer ? '' : data.DefinitionSource || '';
            const facts = Array.isArray(data.Infobox?.content)
                ? data.Infobox.content
                    .filter(item => typeof item.label === 'string' && typeof item.value === 'string' && item.label.length <= 60 && item.value.length <= 200 && !/^(?:wikidata|instance of|article_title|template_name)/i.test(item.label))
                    .slice(0, 8).map(item => `${item.label}: ${item.value}`)
                : [];
            return {
                title: typeof data.Heading === 'string' ? data.Heading.trim() : '',
                text: answer.trim(), facts, source,
                url: data.AbstractText ? data.AbstractURL || '' : data.Answer ? '' : data.DefinitionURL || ''
            };
        };

        const normalizeTopicTitle = title => (title || '').normalize('NFKC').toLowerCase()
            .replace(/[_\s]+/g, ' ').replace(/[^\p{L}\p{N} ]/gu, '').trim();

        const getQuestionTerms = question => {
            const stopWords = new Set(['the', 'and', 'what', 'when', 'where', 'which', 'with', 'about', 'explain', 'describe', 'tell', 'from', 'into', 'have', 'does', 'that', 'this', 'their', 'your', 'more', 'detail', 'history', 'happened', 'after', 'before', 'what', 'who', 'why', 'how', 'was', 'were', 'did', 'for', 'are', 'battle', 'war', 'strategy', 'happens', 'please', 'maharana']);
            return [...new Set(normalizeTopicTitle((question || '').replace(/['’]s\b/gi, '')).split(' ')
                .filter(word => word.length >= 3 && !stopWords.has(word)))];
        };

        const countMatchingTerms = (terms, text) => {
            const words = new Set(normalizeTopicTitle(text).split(' ').filter(Boolean));
            return terms.filter(term => [...words].some(word => word === term ||
                (word.length >= 5 && term.length >= 5 && (word.startsWith(term) || term.startsWith(word))))).length;
        };

        const addRelatedBookReferences = async (topic, references) => {
            if (!Array.isArray(references) || typeof topic !== 'string' || topic.length < 3 || topic.length > 120) return;
            const cleanTopic = topic.replace(/\s*\([^)]*\)\s*$/, '').trim();
            const terms = normalizeTopicTitle(cleanTopic)
                .split(' ').filter(word => word.length >= 3 && !['the', 'and', 'for'].includes(word));
            if (!terms.length || (terms.length === 1 && terms[0].length < 5)) return;
            const url = new URL('https://openlibrary.org/search.json');
            url.searchParams.set('q', cleanTopic);
            url.searchParams.set('fields', 'key,title,author_name');
            url.searchParams.set('limit', '8');
            try {
                const data = await fetchAiSource(url, 'json', 3500);
                const books = Array.isArray(data?.docs) ? data.docs : [];
                let added = 0;
                for (const book of books) {
                    const words = normalizeTopicTitle(book?.title || '').split(' ');
                    if (!terms.every(term => words.includes(term))) continue;
                    const before = references.length;
                    addBookReference(references, book);
                    if (references.length > before && ++added >= 2) break;
                }
            } catch (error) {
                console.error('Related book lookup failed', error);
            }
        };

        const getDetailedSections = (extract, question, articleTitle) => {
            const text = (extract || '').slice(0, 100000);
            const headings = [...text.matchAll(/^={2,}\s*(.+?)\s*={2,}\s*$/gm)];
            const ignored = /^(?:references|sources|notes|bibliography|further reading|external links|see also|citations|in popular culture|film and television)$/i;
            const terms = getQuestionTerms(question).filter(term => countMatchingTerms([term], articleTitle) === 0);
            const sections = headings.map((heading, index) => {
                const title = heading[1].trim();
                const body = text.slice(heading.index + heading[0].length, headings[index + 1]?.index ?? text.length).replace(/\s+/g, ' ').trim();
                const headingScore = countMatchingTerms(terms, title);
                const score = headingScore * 4 + countMatchingTerms(terms, body.slice(0, 5000));
                return { title, body, score, headingScore, index };
            }).filter(section => section.body.length >= 80 && !ignored.test(section.title) && (!terms.length || section.score > 0));
            const bestScore = Math.max(0, ...sections.map(section => section.score));
            const selected = sections.filter(section => !terms.length || section.score >= Math.max(1, Math.ceil(bestScore * 0.75)))
                .sort((a, b) => b.score - a.score || a.index - b.index)
                .slice(0, 4).sort((a, b) => a.index - b.index);
            return selected.map(section => {
                const sentences = section.body.match(/[^.!?]+(?:[.!?]+|$)/g) || [];
                let excerpt = '';
                const matchIndex = terms.length && !section.headingScore
                    ? sentences.findIndex(sentence => countMatchingTerms(terms, sentence) > 0)
                    : 0;
                const start = matchIndex > 0 ? matchIndex - 1 : 0;
                for (const sentence of sentences.slice(start, start + 4)) {
                    const next = sentence.trim();
                    if (excerpt && excerpt.length + next.length > 900) break;
                    if (next.length > 900) break;
                    excerpt += `${excerpt ? ' ' : ''}${next}`;
                }
                return excerpt ? `${section.title}:\n${excerpt}` : '';
            }).filter(Boolean);
        };

        const mergeTopicSummaries = (duck, wiki, isAdvanced, question) => {
            const sentences = [];
            const sentenceLimit = isAdvanced ? 6 : 3;
            const addSentences = text => {
                const parts = (text || '').replace(/\s+/g, ' ').trim().match(/[^.!?]+(?:[.!?]+|$)/g) || [];
                parts.forEach(part => {
                    const sentence = part.trim();
                    if (!sentence || sentences.length >= sentenceLimit) return;
                    const words = new Set(normalizeTopicTitle(sentence).split(' ').filter(word => word.length > 2));
                    const duplicate = sentences.some(existing => {
                        const other = new Set(normalizeTopicTitle(existing).split(' ').filter(word => word.length > 2));
                        const shared = [...words].filter(word => other.has(word)).length;
                        return words.size && other.size && shared / Math.min(words.size, other.size) >= 0.8;
                    });
                    if (!duplicate) sentences.push(sentence);
                });
            };
            if (duck) addSentences(duck.text);
            if (wiki) addSentences(wiki.extract.split(/^={2,}\s*.+?\s*={2,}\s*$/m)[0]);
            const title = (wiki && wiki.title) || (duck && duck.title) || '';
            const facts = duck ? duck.facts.slice(0, isAdvanced ? 6 : 2) : [];
            let answer = `${title ? `${title}: ` : ''}${sentences.join(' ')}`;
            if (facts.length) answer += `\n\nKey details:\n${facts.map(fact => `- ${fact}`).join('\n')}`;
            if (isAdvanced && wiki) {
                const sections = getDetailedSections(wiki.extract, question, wiki.title);
                if (sections.length) answer += `\n\nMore detail:\n\n${sections.join('\n\n')}`;
                else answer += '\n\nI could not find additional article sections clearly related to your question.';
            } else if (isAdvanced) {
                answer += '\n\nA longer article could not be loaded for this question.';
            }
            const credits = [];
            if (duck) credits.push(`Web search: DuckDuckGo${duck.source ? ` (${String(duck.source).replace(/[\r\n]+/g, ' ').slice(0, 80)})` : ''}`);
            let duckUsesWikipedia = Boolean(duck && /^wikipedia$/i.test(String(duck.source || '')));
            try {
                if (duck?.url && new URL(duck.url).hostname === 'en.wikipedia.org') duckUsesWikipedia = true;
            } catch (error) { /* An invalid source URL cannot establish attribution. */ }
            if (wiki || duckUsesWikipedia) {
                const articleUrl = wiki
                    ? `https://en.wikipedia.org/wiki/${encodeURIComponent(wiki.title.replace(/ /g, '_'))}`
                    : duck.url;
                credits.push(`Wikipedia text: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)${articleUrl ? ` · ${articleUrl}` : ''}`);
            }
            if (credits.length) answer += `\n\nSource: ${credits.join(' · ')}`;
            return answer;
        };

        // Original poems kept on the site so they can be read without an online lookup.
        const kidsPoems = [
            { title: 'Morning at My Window', topics: ['sun', 'sunshine', 'sunrise', 'morning'], lines: [
                'The sun peeks through my window square,', 'And warms the sleepy morning air.',
                'I stretch my arms and start to say,', 'Hello, bright world; hello, new day!'
            ] },
            { title: 'Moonlight on the Floor', topics: ['moon', 'moonlight'], lines: [
                'A patch of moonlight finds my floor,', 'Then tiptoes gently to the door.',
                'It rests beside my favorite chair,', 'A silver puddle waiting there.'
            ] },
            { title: 'A Pocket of Stars', topics: ['star', 'stars', 'starlight'], lines: [
                'I count the stars above the trees,', 'While nighttime rustles in the breeze.',
                'Though none can fit inside my hand,', 'Their tiny lights look bright and grand.'
            ] },
            { title: 'Rain on the Roof', topics: ['rain', 'rainy', 'rainfall'], lines: [
                'Rain taps softly on the tiles,', 'And travels down the path for miles.',
                'I wear my boots and take a peek:', 'A puddle splashes on my cheek!'
            ] },
            { title: 'After the Rain', topics: ['rainbow', 'rainbows'], lines: [
                'The shower leaves; the clouds divide,', 'A band of colors stretches wide.',
                'I point it out to someone near:', 'A rainbow makes the sky feel clear.'
            ] },
            { title: 'Cloud Shapes', topics: ['cloud', 'clouds', 'sky'], lines: [
                'A cloud becomes a fuzzy bear,', 'Then turns into a floating chair.',
                'I blink, and drifting out of view,', 'It finds a shape entirely new.'
            ] },
            { title: 'The Patient Seed', topics: ['seed', 'seeds', 'garden', 'gardening'], lines: [
                'A tiny seed lies out of sight,', 'Drinking the rain, dreaming of light.',
                'A tender leaf peeks up one day;', 'I cheer to see it find its way.'
            ] },
            { title: 'Flower by the Wall', topics: ['flower', 'flowers', 'blossom'], lines: [
                'A flower grows beside the wall,', 'Not very wide, not very tall.',
                'It opens when the morning glows', 'And closes when the cool wind blows.'
            ] },
            { title: 'The Shade Tree', topics: ['tree', 'trees', 'forest'], lines: [
                'Our tree holds branches up so high,', 'They draw green patterns on the sky.',
                'Below, its shade is wide and free:', 'A quiet reading place for me.'
            ] },
            { title: 'Butterfly Landing', topics: ['butterfly', 'butterflies'], lines: [
                'A butterfly with painted wings', 'Rests on a leaf while summer sings.',
                'I watch it from a step away;', 'It lifts and dances through the day.'
            ] },
            { title: 'Busy Little Bee', topics: ['bee', 'bees'], lines: [
                'A bee goes visiting bloom by bloom,', 'Among the flowers near my room.',
                'It gathers food and flies away;', 'I let it work in peace today.'
            ] },
            { title: 'A Bird at Breakfast', topics: ['bird', 'birds', 'sparrow'], lines: [
                'A bird arrives outside at eight', 'And perches on the garden gate.',
                'It sings a note, then turns its head,', 'As if to hear what I have said.'
            ] },
            { title: 'Cat in a Box', topics: ['cat', 'cats', 'kitten', 'kittens', 'animal', 'animals'], lines: [
                'My cat has found a little box', 'And filled it up with paws and socks.',
                'She blinks at me, then curls up tight;', 'Her cardboard castle fits just right.'
            ] },
            { title: 'Paws on the Path', topics: ['dog', 'dogs', 'puppy', 'puppies'], lines: [
                'My dog and I walk down the lane;', 'He sniffs the grass after the rain.',
                'We pause beneath a shady tree,', 'Then take the long way home for tea.'
            ] },
            { title: 'Elephant Steps', topics: ['elephant', 'elephants'], lines: [
                'An elephant walks slowly past,', 'With careful steps, not rushed or fast.',
                'Its trunk can reach and lift and sway,', 'A helpful tool throughout the day.'
            ] },
            { title: 'At the Seashore', topics: ['ocean', 'sea', 'beach', 'seashore'], lines: [
                'A gentle wave rolls to my feet,', 'Then slips away in quick retreat.',
                'I build a tower in the sand', 'And draw a doorway with my hand.'
            ] },
            { title: 'River Journey', topics: ['river', 'rivers', 'stream'], lines: [
                'A river winds along its way,', 'Past reeds that sway throughout the day.',
                'It carries sunlight past each tree,', 'And wanders onward toward the sea.'
            ] },
            { title: 'Mountain Morning', topics: ['mountain', 'mountains', 'hill'], lines: [
                'The mountain wears a cap of cloud;', 'The breeze is soft, the birds are loud.',
                'We climb a little, stop, and see', 'How wide the winding path can be.'
            ] },
            { title: 'The Sharing Bench', topics: ['friend', 'friends', 'friendship'], lines: [
                'There is a bench beside our slide', 'With room for someone at my side.',
                'A smile, a story, room for two:', 'That is how a friendship grew.'
            ] },
            { title: 'A Small Kind Thing', topics: ['kind', 'kindness', 'helping'], lines: [
                'I pick the pencils from the floor', 'And hold a heavy classroom door.',
                'A small kind thing can help a day', 'Feel a little brighter on its way.'
            ] },
            { title: 'Together at Home', topics: ['family', 'home', 'parents'], lines: [
                'At home we share a meal and talk', 'Of things we noticed on our walk.',
                'Some days are busy, some are slow;', 'Together is the place we grow.'
            ] },
            { title: 'The Question Box', topics: ['school', 'teacher', 'learning', 'study'], lines: [
                'At school a question starts to grow:', 'How do the flowers seem to know?',
                'We look and read, and then we see:', 'There is so much to learn with me.'
            ] },
            { title: 'A Paper Rocket', topics: ['space', 'rocket', 'imagination'], lines: [
                'I fold a rocket out of white', 'And draw three windows shining bright.',
                'Across my desk it takes a flight', 'To visit planets in the night.'
            ] },
            { title: 'A Quiet Goodnight', topics: ['bedtime', 'sleep', 'night'], lines: [
                'My books are stacked; my shoes are near;', 'The house grows quiet, warm, and clear.',
                'I close my eyes and breathe in slow;', 'Tomorrow has its own hello.'
            ] },
            { title: 'A Brave Small Step', topics: ['brave', 'bravery', 'courage'], lines: [
                'A brave small step can start with fear,', 'And someone kind can stand quite near.',
                'I try, I pause, I try once more;', 'Each little step can open a door.'
            ] },
            { title: 'The Story of Pratap', topics: ['pratap', 'mewar', 'maharana pratap'], lines: [
                'In Mewar hills, a story grew', 'Of holding steady, seeing through.',
                'We learn from history, ask, and read', 'Of courage joined with thoughtful deed.'
            ] },
            { title: 'Chetak in the Hills', topics: ['chetak', 'horse', 'horses'], lines: [
                'Chetak is remembered still', 'In stories carried hill to hill.',
                'A tale of loyalty and care,', 'A friendship people love to share.'
            ] }
        ];
        const previousKidsPoemChoices = { simple: [], advanced: [] };

        const isKidsPoemRequest = question => {
            const title = question.trim().replace(/[?.!]+$/, '').toLowerCase();
            if (kidsPoems.some(poem => poem.title.toLowerCase() === title)) return true;
            if (/^(?:what (?:is|are)|define)\s+(?:a |the )?(?:poems?|poetry|rhymes?)[?.!]*$/i.test(question.trim())) return false;
            return /\b(?:poems?|poetry|rhymes?)\b/i.test(question) &&
                !/\b(?:who wrote|who writes|author|written by|meaning|analysis|analy[sz]e|explain|definition|history of|translate|poems? by|rhymes? by)\b/i.test(question);
        };

        const getKidsPoemAnswer = (question, isAdvanced = false) => {
            const normalized = ` ${question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;
            const showAll = /\ball\b/i.test(question);
            const match = kidsPoems.find(poem => normalized.includes(` ${poem.title.toLowerCase()} `)) ||
                kidsPoems.find(poem => poem.topics.some(topic => normalized.includes(` ${topic} `)));
            if (match && !showAll) return `${match.title}\n\n${match.lines.join('\n')}`;
            const genericWords = new Set(['a', 'an', 'the', 'i', 'me', 'my', 'you', 'your', 'can', 'could', 'would', 'please', 'give', 'show', 'tell', 'read', 'share', 'write', 'make', 'find', 'want', 'like', 'need', 'another', 'different', 'new', 'more', 'some', 'any', 'one', 'best', 'nice', 'good', 'short', 'long', 'little', 'lovely', 'beautiful', 'fun', 'funny', 'simple', 'advanced', 'mode', 'in', 's', 'children', 'child', 'kids', 'kid', 'baby', 'toddler', 'toddlers', 'son', 'daughter', 'sister', 'brother', 'boy', 'boys', 'girl', 'girls', 'age', 'aged', 'year', 'years', 'old', 'nursery', 'popular', 'famous', 'favorite', 'favourite', 'top', 'random', 'randomly', 'choose', 'recommend', 'suggest', 'recite', 'list', 'topics', 'choices', 'available', 'collection', 'titles', 'options', 'all', 'for', 'to', 'of', 'on', 'about', 'poem', 'poems', 'poetry', 'rhyme', 'rhymes']);
            const specificWords = normalized.trim().split(' ').filter(word => word && !/^\d+$/.test(word) && !genericWords.has(word));
            if (!showAll && specificWords.length) {
                return 'I do not have a saved poem on that topic yet. Try asking for a poem about a rainbow, a dog, friendship, or courage. You can also ask for the poem list.';
            }
            const shuffled = kidsPoems.map(poem => poem.title);
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            const mode = isAdvanced ? 'advanced' : 'simple';
            const count = showAll ? shuffled.length : Math.min(isAdvanced ? 10 : 3, shuffled.length);
            const previous = previousKidsPoemChoices[mode];
            if (!showAll && previous.length === count && count < shuffled.length &&
                shuffled.slice(0, count).every(title => previous.includes(title))) {
                [shuffled[0], shuffled[count]] = [shuffled[count], shuffled[0]];
            }
            const choices = shuffled.slice(0, count);
            if (!showAll) previousKidsPoemChoices[mode] = choices;
            return { kind: 'poemChoices', text: `Here are ${count} original poems and rhymes. Choose one to read:`, choices };
        };

        const resolveAiAnswer = async (question, options = {}) => {
            if (isKidsPoemRequest(question)) return getKidsPoemAnswer(question, options.advanced === true);
            const isAdvanced = options.advanced === true;
            const references = Array.isArray(options.references) ? options.references : null;
            const formatMathForMode = answer => {
                if (isAdvanced) return answer;
                const shortAnswer = answer.split('\n\n')[0];
                return /Decimal results from the calculator may be rounded\./.test(answer)
                    ? `${shortAnswer}\nDecimal result may be rounded.` : shortAnswer;
            };
            const isConversational = /^(hi|hello|hey|namaste|hlo|jai|jai hind|jai maharana|thanks|thank you|dhanyavaad|shukriya|how are you|how r u|how r u doing|how r u feeling|can you help me|can u help me|can u help|can you help)[?.!]*$/i.test(normalizeUserQuery(question));
            if (isConversational) return getConversationAnswer(question, options.advanced === true);

            const surdAnswer = getSurdReciprocalAnswer(question);
            if (surdAnswer) return formatMathForMode(surdAnswer);
            const cubicAnswer = getCubicRootCubesAnswer(question);
            if (cubicAnswer) return formatMathForMode(cubicAnswer);
            if (/\broots\b/i.test(question) && /\b(?:polynomial|equation)\b/i.test(question) && /(?:³|\^\s*(?:3|\{3\}))/.test(question)) {
                return 'I cannot yet solve this particular roots question. I can explain the sum of cubes of a, b, and c for a monic cubic with integer coefficients when the question follows the form “Let a, b, and c be the roots of the polynomial x³ - 6x² + 11x - 6 = 0. What is the value of a³ + b³ + c³?”';
            }
            const integralAnswer = getSymmetricTrigIntegralAnswer(question);
            if (integralAnswer) return formatMathForMode(integralAnswer);
            if (isUnsupportedCalculusRequest(question)) {
                return 'I cannot solve and explain this calculus problem yet. I can currently calculate arithmetic expressions and explain certain symmetric sine and cosine integrals.';
            }

            const expression = getMathExpression(question);
            const word = getDictionaryWord(question);
            const bookQuery = getBookQuery(question);
            if (expression || word || bookQuery !== null) {
                const localAnswer = expression ? getLocalArithmeticAnswer(expression) : null;
                if (localAnswer) return formatMathForMode(localAnswer);
                const label = expression ? 'Calculator' : word ? 'Free Dictionary' : 'Open Library';
                if (bookQuery === '') return 'Please include a title, author, or topic to search for books.';
                try {
                    const result = expression ? await lookupMath(expression) : word ? await lookupDictionary(word, references) : await lookupBooks(bookQuery, references);
                    if (result) return expression ? formatMathForMode(result) : result;
                    return `No ${label} result was found. Please check your ${expression ? 'expression' : word ? 'word' : 'book search'} and try again.`;
                } catch (error) {
                    console.error(`${label} lookup failed`, error);
                    if (expression && error.status === 400) return 'I could not evaluate that expression. Please check it and try again.';
                    return `${label} is unavailable right now. Please check your connection and try again.`;
                }
            }

            const lookupQuestion = question.replace(/^\s*let\s+(?=[\p{L}])/iu, '')
                .replace(/\bpyschology\b/gi, 'psychology');
            const [duckResult, wikiResult] = await Promise.allSettled([
                lookupDuckDuckGo(lookupQuestion), fetchWikipediaTopic(lookupQuestion, isAdvanced)
            ]);
            if (duckResult.status === 'rejected') console.error('DuckDuckGo lookup failed', duckResult.reason);
            if (wikiResult.status === 'rejected') console.error('Wikipedia lookup failed', wikiResult.reason);
            const questionTerms = getQuestionTerms(lookupQuestion).filter(term => !['let', 'book', 'novel'].includes(term));
            const matchesQuestion = text => !questionTerms.length || countMatchingTerms(questionTerms, text) >= Math.ceil(questionTerms.length / 2);
            const duckCandidate = duckResult.status === 'fulfilled' ? duckResult.value : null;
            const wikiCandidate = wikiResult.status === 'fulfilled' ? wikiResult.value : null;
            const duck = duckCandidate && matchesQuestion(duckCandidate.title || duckCandidate.text) ? duckCandidate : null;
            const wiki = wikiCandidate && matchesQuestion(wikiCandidate.title) ? wikiCandidate : null;
            const answerWithReferences = async (selectedDuck, selectedWiki) => {
                const answer = mergeTopicSummaries(selectedDuck, selectedWiki, isAdvanced, question);
                if (references) {
                    if (selectedWiki) {
                        const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(selectedWiki.title.replace(/ /g, '_'))}`;
                        addAiReference(references, { label: selectedWiki.title, url, kind: 'web' });
                    }
                    if (selectedDuck?.url) {
                        addAiReference(references, { label: `${selectedDuck.title || 'Result'}${selectedDuck.source ? ` — ${selectedDuck.source}` : ''}`, url: selectedDuck.url, kind: 'web' });
                    }
                    await addRelatedBookReferences(selectedWiki?.title || selectedDuck?.title, references);
                }
                return answer;
            };
            if (duck && wiki) {
                const normalizeResultTitle = title => normalizeTopicTitle((title || '').replace(/\s*\((?:book|novel)\)\s*$/i, ''));
                const duckTitle = normalizeResultTitle(duck.title);
                const wikiTitle = normalizeResultTitle(wiki.title);
                let linkedTitle = '';
                try {
                    const linkedUrl = new URL(duck.url);
                    if (linkedUrl.hostname === 'en.wikipedia.org' && linkedUrl.pathname.startsWith('/wiki/')) {
                        linkedTitle = normalizeResultTitle(decodeURIComponent(linkedUrl.pathname.slice(6)).replace(/_/g, ' '));
                    }
                } catch (error) { /* An absent or invalid link cannot establish a match. */ }
                if (wikiTitle && (duckTitle === wikiTitle || linkedTitle === wikiTitle)) {
                    return answerWithReferences(duck, wiki);
                }
                if (duckTitle && wikiTitle) {
                    return `I found different possible matches: “${duck.title}” and “${wiki.title}”. Please add more detail so I can identify the right topic.`;
                }
                return answerWithReferences(null, wiki);
            }
            if (duck || wiki) return answerWithReferences(duck, wiki);
            if (!isAdvanced && isPratapHistoryQuestion(question)) {
                return getAiAnswer(question);
            }
            return duckResult.status === 'rejected' || wikiResult.status === 'rejected'
                ? 'Online lookup is unavailable right now. Please check your connection and try again.'
                : 'I could not find a reliable answer. Please rephrase your question or add more detail.';
        };
        const resetAiChat = () => {
            stopAiTyping();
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

        const applyClearedAiHistory = keepHistoryOpen => {
            const draft = aiInput.value;
            aiConversations = [];
            resetAiChat();
            aiInput.value = draft;
            if (keepHistoryOpen) setAiHistoryOpen(true);
        };

        const clearAiHistory = () => {
            if (!aiConversations.length) return;
            try {
                window.localStorage.removeItem(aiHistoryStorageKey);
            } catch (error) {
                console.error('Unable to clear AI chat history', error);
                if (aiHistoryStatus) aiHistoryStatus.textContent = 'Could not clear saved history. Please try again.';
                return;
            }
            applyClearedAiHistory(true);
            if (aiHistoryStatus) aiHistoryStatus.textContent = 'Chat history cleared.';
            if (aiHistoryClose) aiHistoryClose.focus();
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

        const getPersonTopic = question => {
            const text = question.trim().replace(/[?.!]+$/, '').trim();
            if (!text || text.length > 100 || /\b(?:and|versus|vs|compare|father|mother|parents?|wife|husband|spouse|son|daughter|children|brother|sister|successor|predecessor|killed|assassinated|defeated|won)\b/i.test(text)) return null;
            const match = text.match(/^(?:who (?:is|was)|when did|where did|why did|how did|what did|what (?:are|were)|tell me about|information about|give me information about|biography of|life of|history of|what about|about|describe)\s+(.+)$/i) ||
                text.match(/^what (?:is|was)\s+(?:the\s+)?(?:contribution|role|legacy|story|history) of\s+(.+)$/i) ||
                text.match(/^what (?:is|was)\s+(.+?)\s+(?:famous|known) for$/i);
            const topic = match ? match[1].trim() : text;
            if (!/^[\p{L}\p{M} .'’-]+$/u.test(topic) || topic.split(/\s+/).length > 7) return null;
            if (!match && /^(?:who|what|when|where|why|how|which|whose|define|calculate|evaluate|compute|list|find|show|give|explain|describe)\b/i.test(topic)) return null;
            return topic;
        };

        const getPersonTopicForAnswer = question => {
            if (getMathExpression(question) || getDictionaryWord(question) || getBookQuery(question) !== null) return null;
            return getPersonTopic(question);
        };

        const getPersonImages = async topic => {
            if (!topic) return [];
            const wikiUrl = new URL('https://en.wikipedia.org/w/api.php');
            wikiUrl.searchParams.set('action', 'query');
            wikiUrl.searchParams.set('generator', 'search');
            wikiUrl.searchParams.set('gsrsearch', topic);
            wikiUrl.searchParams.set('gsrnamespace', '0');
            wikiUrl.searchParams.set('gsrlimit', '1');
            wikiUrl.searchParams.set('prop', 'pageimages|categories');
            wikiUrl.searchParams.set('piprop', 'thumbnail|name');
            wikiUrl.searchParams.set('pithumbsize', '480');
            wikiUrl.searchParams.set('pilicense', 'free');
            wikiUrl.searchParams.set('cllimit', 'max');
            wikiUrl.searchParams.set('format', 'json');
            wikiUrl.searchParams.set('origin', '*');
            const data = await fetchAiSource(wikiUrl, 'json', 5000);
            const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
            const page = pages.find(item => item && item.title && item.pageimage && item.thumbnail?.source);
            if (!page || !isAllowedAiImageSource(page.thumbnail.source)) return [];

            const titleWords = normalizeTopicTitle(page.title).split(' ').filter(word => word.length > 1);
            const topicWords = normalizeTopicTitle(topic.replace(/['’]s\b/gi, '')).split(' ').filter(word => word.length > 1 && !['the', 'of'].includes(word));
            const allPresent = (first, second) => first.length > 0 && first.every(word => second.includes(word));
            if (!allPresent(titleWords, topicWords) && !allPresent(topicWords, titleWords)) return [];
            const isPerson = (page.categories || []).some(category =>
                /^Category:(?:Living people|\d{1,4}(?: BC)? (?:births|deaths)|Year of birth (?:missing|unknown)|Year of death (?:missing|unknown))(?:\b|$)/i.test(category.title || '')
            );
            if (!isPerson) return [];

            const commonsUrl = new URL('https://commons.wikimedia.org/w/api.php');
            commonsUrl.searchParams.set('action', 'query');
            commonsUrl.searchParams.set('prop', 'imageinfo');
            commonsUrl.searchParams.set('titles', `File:${page.pageimage}`);
            commonsUrl.searchParams.set('iiprop', 'url|extmetadata|sha1');
            commonsUrl.searchParams.set('format', 'json');
            commonsUrl.searchParams.set('origin', '*');
            const searchUrl = new URL('https://commons.wikimedia.org/w/api.php');
            searchUrl.searchParams.set('action', 'query');
            searchUrl.searchParams.set('generator', 'search');
            searchUrl.searchParams.set('gsrsearch', page.title);
            searchUrl.searchParams.set('gsrnamespace', '6');
            searchUrl.searchParams.set('gsrlimit', '12');
            searchUrl.searchParams.set('prop', 'imageinfo');
            searchUrl.searchParams.set('iiprop', 'url|extmetadata|sha1');
            searchUrl.searchParams.set('iiurlwidth', '360');
            searchUrl.searchParams.set('format', 'json');
            searchUrl.searchParams.set('origin', '*');

            const [primaryResult, additionalResult] = await Promise.allSettled([
                fetchAiSource(commonsUrl, 'json', 5000), fetchAiSource(searchUrl, 'json', 5000)
            ]);
            const getFiles = result => result.status === 'fulfilled' && result.value?.query?.pages
                ? Object.values(result.value.query.pages) : [];
            const makeImage = (file, thumbnail, name) => {
                const info = file?.imageinfo?.[0];
                const metadata = info?.extmetadata || {};
                const artist = cleanCommonsMetadata(metadata.Artist?.value).slice(0, 120);
                const license = cleanCommonsMetadata(metadata.LicenseShortName?.value).slice(0, 80);
                const attributionRequired = /^true$/i.test(metadata.AttributionRequired?.value || '') || !/\b(?:public domain|cc0)\b/i.test(license);
                if (!info || !isAllowedAiImageSource(thumbnail) || !isAllowedCommonsSourcePage(info.descriptionurl) || !license ||
                    (attributionRequired && !artist)) return null;
                return {
                    kind: 'person', subject: page.title, name, src: thumbnail,
                    fullSrc: isAllowedAiImageSource(info.url) ? info.url : '',
                    sourceUrl: info.descriptionurl, artist, license,
                    imageHash: typeof info.sha1 === 'string' ? info.sha1 : ''
                };
            };
            const primaryFile = getFiles(primaryResult).find(file => file.imageinfo?.[0]);
            const primary = makeImage(primaryFile, page.thumbnail.source, `Image associated with ${page.title}`);
            const subjectWords = normalizeTopicTitle(page.title).split(' ').filter(word => word.length > 1);
            const additional = getFiles(additionalResult)
                .sort((first, second) => (first.index || 0) - (second.index || 0))
                .filter(file => {
                    const name = (file.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
                    const words = normalizeTopicTitle(name.replace(/['’]s\b/gi, '')).split(' ');
                    return subjectWords.length > 0 && subjectWords.every(word => words.includes(word)) &&
                        !/\b(?:poster|newspaper|stamp|coin|book|signature|map|flag|logo|school|university|hospital|airport|railway|road|building|museum|memorial|tomb)\b/i.test(name);
                })
                .map(file => {
                    const caption = file.title.replace(/^File:/i, '').replace(/_/g, ' ').replace(/\.[^.]+$/, '').slice(0, 120);
                    return makeImage(file, file.imageinfo?.[0]?.thumburl, caption);
                })
                .filter(Boolean);
            const images = [];
            const hashes = new Set();
            const sources = new Set();
            [primary, ...additional].filter(Boolean).forEach(image => {
                if (images.length >= 3 || sources.has(image.sourceUrl) || (image.imageHash && hashes.has(image.imageHash))) return;
                images.push(image);
                sources.add(image.sourceUrl);
                if (image.imageHash) hashes.add(image.imageHash);
            });
            return images;
        };

        const portraitMatchesAnswer = (portrait, answer) => {
            if (!portrait || typeof answer !== 'string') return false;
            const heading = answer.split('\n')[0].match(/^([^:]{1,120}):\s/);
            return Boolean(heading && normalizeTopicTitle(heading[1]) === normalizeTopicTitle(portrait.subject));
        };

        const askAi = async (question, attachments = [], options = {}) => {
            const cleanQuestion = (question || '').toString().trim();
            if (!cleanQuestion && attachments.length === 0) return;
            const submittedQuestion = cleanQuestion || 'Please help me with the attached image(s).';
            const asksForKidsPoem = attachments.length === 0 && isKidsPoemRequest(submittedQuestion);
            const asksForImageGeneration = attachments.length === 0 &&
                /\b(generate|create|make|draw|design|produce)\b/i.test(submittedQuestion) &&
                /\b(images?|photos?|pictures?|artwork|illustrations?|drawings?)\b/i.test(submittedQuestion);
            const asksForImages = !asksForKidsPoem && attachments.length === 0 &&
                (/\b(images?|photos?|pictures?|wallpapers?)\b/i.test(submittedQuestion) || asksForImageGeneration);

            // Defensive: also block inside AI flow (voice + prompt clicks)
            if (isBlockedQuery(submittedQuestion)) {
                addAiWarning('I can’t help with that request. Please ask an educational question using appropriate language.');
                return;
            }

            stopAiTyping();
            if (!currentConversationId) {
                createAiConversation(submittedQuestion);
            }
            if (aiToolShell) aiToolShell.classList.add('has-conversation');
            const welcomeMessage = aiWindow.querySelector('.ai-welcome-card');
            if (welcomeMessage) welcomeMessage.remove();
            addAiMessage('You', submittedQuestion, 'user', { images: attachments });
            persistAiMessage('user', submittedQuestion, '', attachments);
            if (!options.preserveComposer) {
                aiInput.value = '';
                pendingAiImages.splice(0, pendingAiImages.length);
                updateAiAttachmentPreview();
                if (aiAttachmentStatus) aiAttachmentStatus.textContent = '';
            }
            const requestToken = aiRequestToken + 1;
            aiRequestToken = requestToken;
            const isAdvanced = advancedModeEnabled;
            const loadingLabel = asksForKidsPoem
                ? 'Choosing a poem'
                : asksForImages
                ? 'Searching for matching images'
                : isAdvanced
                    ? 'Finding relevant information'
                    : 'Searching the web';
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
                const personTopic = !asksForImages && !asksForKidsPoem && attachments.length === 0
                    ? getPersonTopicForAnswer(submittedQuestion)
                    : null;
                const portraitPromise = personTopic
                    ? getPersonImages(personTopic).catch(error => {
                        console.error('Person image lookup failed', error);
                        return [];
                    })
                    : Promise.resolve([]);
                const answerReferences = [];
                const [resolvedResult, images, portraits] = await Promise.all([
                    asksForImages
                        ? Promise.resolve('')
                        : attachments.length > 0 && /\b(what is in|what's in|describe|identify|recognize|analy[sz]e)\b/i.test(submittedQuestion)
                            ? Promise.resolve('I received your image, but this demo assistant cannot analyze uploaded image contents yet.')
                            : resolveAiAnswer(submittedQuestion, { advanced: isAdvanced, references: answerReferences }),
                    imageSearchPromise,
                    portraitPromise,
                    wait(minimumDelay)
                ]);

                if (requestToken !== aiRequestToken) {
                    removeAiLoadingMessage(loadingMessage);
                    return;
                }

                removeAiLoadingMessage(loadingMessage);
                const poemChoices = asksForKidsPoem && resolvedResult?.kind === 'poemChoices' && Array.isArray(resolvedResult.choices)
                    ? resolvedResult.choices.filter(title => kidsPoems.some(poem => poem.title === title)).slice(0, 27)
                    : [];
                const resolvedAnswer = typeof resolvedResult === 'string' ? resolvedResult :
                    typeof resolvedResult?.text === 'string' ? resolvedResult.text : 'Sorry, I could not prepare that answer right now.';
                const displayedImages = asksForImages
                    ? [...siteImages, ...images].slice(0, 5)
                    : portraits.filter(portrait => portraitMatchesAnswer(portrait, resolvedAnswer));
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
                                : 'I could not load image results just now. Check your connection and try again.';
                    } else if (displayedImages.length > 0) {
                        answer = asksForImageGeneration
                            ? siteImages.length > 0
                                ? `I can't generate images myself, but here is the matching image from this website and similar images found online for "${imageTopic}".`
                                : `I can't generate images myself, but here are similar images found online for "${imageTopic}".`
                            : siteImages.length > 0
                                ? `Here is the matching image from this website, along with more online images for "${imageTopic}".`
                                : `Here are images matching "${imageTopic}".`;
                    } else {
                        answer = asksForImageGeneration
                            ? `I can't generate images myself, and I couldn't find matching images online for "${imageTopic}". Try a different description.`
                            : 'No matching images were found. Try a different name or description.';
                    }
                }
                const answerDisclaimer = asksForKidsPoem
                    ? ''
                    : asksForImages
                    ? 'Online image credits and license details are provided with each result.'
                    : aiResponseDisclaimer;
                const suggestAdvanced = !isAdvanced && !asksForImages && !asksForKidsPoem && attachments.length === 0;
                addAiMessage('Synergy AI', answer, 'bot', {
                    scrollToBottom: !isAdvanced,
                    animate: true,
                    images: displayedImages,
                    disclaimer: answerDisclaimer,
                    suggestAdvanced,
                    poemChoices,
                    references: answerReferences,
                    resourceQuery: submittedQuestion
                });
                persistAiMessage('bot', answer, answerDisclaimer, displayedImages, submittedQuestion, suggestAdvanced, poemChoices, answerReferences);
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
            /\b(?:asshole|bitch|bastard|bullshit|dumbass|jackass)\b/i,
            // Obfuscations (basic leetspeak-ish patterns)
            /\bf\s*u\s*c\s*k\b/i,
            /\bs\s*e\s*x\b/i,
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
            /\bmast[eu]r(?:bat(?:e|es|ed|ing|ion|ions|ory)?|bau(?:tion|te|ting)|ab(?:tion|te|ting|ate|ating))\b/i,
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
            const s = normalizeUserQuery(q).normalize('NFKC').replace(/[\p{P}\p{S}_]+/gu, ' ');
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

        if (aiHistoryClear) {
            aiHistoryClear.addEventListener('click', clearAiHistory);
        }

        window.addEventListener('storage', event => {
            if (event.key !== aiHistoryStorageKey || event.newValue !== null) return;
            const wasOpen = Boolean(aiHistoryPanel && !aiHistoryPanel.hidden);
            applyClearedAiHistory(wasOpen);
            if (aiHistoryStatus && wasOpen) aiHistoryStatus.textContent = 'Chat history cleared in another tab.';
        });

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
                            addAiWarning('I can’t help with that request. Please ask an educational question using appropriate language.');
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
