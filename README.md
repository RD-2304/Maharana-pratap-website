# Maharana Pratap Website

This is a comprehensive website dedicated to Maharana Pratap, the legendary Rajput king of Mewar known for his resistance against the Mughal Empire.

## Pages

- **Home**: Introduction and key facts about Maharana Pratap
- **Biography**: Detailed life story, early life, ascension, resistance, and death
- **Timeline**: Chronological events of his life
- **Battles**: Major battles, including Haldighati and guerrilla warfare
- **Legacy**: Cultural impact, patronage of arts, and national hero status
- **Gallery**: Images including portraits, statues, and depictions
- **Contact**: Contact form for inquiries
- **About**: Tribute context and a live anonymous visitor presence panel

## Features

- Responsive design with Rajput-themed colors
- Interactive image gallery with navigation
- Smooth scrolling navigation
- Comprehensive historical content
- Mobile-friendly layout
- Browser privacy controls and safer contact email composition
- Anonymous live presence for visitors using the same browser origin, including pages visited outside About
- Synergy AI provides in-chat lookups: DuckDuckGo Instant Answers for general topics, math.js for calculations, Free Dictionary for English definitions, and Open Library for book searches. These public services do not require API keys. Try `calculate (2 + 3) * 4`, `what is the meaning of courage?`, or `books about Maharana Pratap`.
- Simple arithmetic, including `2+2=`, is calculated locally and does not depend on the math.js service. More complex expressions still use the online service.
- Structured school-maths questions are answered locally with exact fraction arithmetic: percentages, fractions of a quantity, ratios and proportions, HCF/LCM, averages, one-variable linear equations, common geometry formulas, and standard length, mass, capacity, and time conversions. Try `What is 25% of 480?`, `Solve 3x + 5 = 20`, or `Find the area of a rectangle with length 12 cm and width 5 cm`.
- Math questions show a short answer in normal mode. Enable **Think harder** in the + menu and ask again to see the checked calculation steps and explanation.
- The assistant can explain the symmetry method for integrals of the form `\int_{0}^{\pi/2} \frac{\sin^n x}{\sin^n x + \cos^n x} dx`, where n is a positive integer. It does not yet solve arbitrary calculus or every free-form word problem; unsupported questions are not guessed.
- For questions phrased like “Let a, b, and c be the roots of the polynomial x³ - 6x² + 11x - 6 = 0. What is the value of a³ + b³ + c³?”, it explains Vieta's formulas and the sum-of-cubes identity for monic cubics with integer coefficients.
- For questions like “If x = 8 - 3√7, find x + 1/x”, it can calculate the exact answer using the conjugate; the detailed method is available in Think harder mode.
- The chat includes 27 original poems for children, stored in `jscript.js`. A general request such as `kids rhymes` offers three shuffled choices in Simple Mode or ten in Advanced Mode; select a title to read it. Ask for `list all poems` to see the full collection, or request a topic such as `a poem about a rainbow`. To add your own, add an entry with a title, topic words, and lines to the `kidsPoems` collection.
- For supported questions about a person, the chat can display up to three related images with their Wikimedia Commons credits and licenses. Results may include historical artwork as well as photographs. If suitable images are unavailable, the answer remains text-only.

## Technologies Used

- HTML5
- CSS3 (with Grid and Flexbox)
- JavaScript (ES6)

## How to Run

Serve the site through a local HTTP server (for example, the VS Code Live Server extension) and open its `http://localhost` address. YouTube may block embedded playback when `index.html` is opened directly as a `file://` page; use the featured video's YouTube link as a fallback.

For general questions, the assistant sends the query from the visitor's browser to both DuckDuckGo and Wikipedia, then combines matching results and removes repeated sentences. It may also search Open Library using the matched topic to suggest related catalog entries. If the services identify different topics, it asks for clarification; if only one responds, it can use that result. Other queries go to their relevant public service. Providers can see the query and the visitor's IP address, so do not enter sensitive information. Internet access is required; availability and rate limits are controlled by the providers. DuckDuckGo's Instant Answer API is not a full web search API and may return no answer; its answers can also use Wikipedia and should not be treated as independent confirmation. Open Library returns catalog metadata, not full books. This site does not connect to a generative language model, so results are combined rather than independently verified AI synthesis.

For general questions, Advanced Mode also loads the full Wikipedia article and shows longer excerpts from up to five relevant sections. Requests such as “write a long answer about photosynthesis” search for the topic rather than the answer-length instructions. It relies on available article text and cannot generate original analysis, guarantee a requested word count, or guarantee that every section answers the question.

If Wikipedia's search or article endpoint fails, the assistant can try its summary endpoint. If no online source provides a matching answer for a Maharana Pratap history question, both modes can fall back to the site's built-in notes; Advanced Mode shows related details and labels them as built-in notes rather than a full researched answer. Other questions still require their relevant online service.

For publishing and privacy guidance, see [SECURITY.md](SECURITY.md).

The visitor presence panel is intentionally client-side for this static site. It tracks anonymous sessions across this site's open pages in the same browser origin, expires inactive entries after three minutes, and does not collect names, emails, or IP addresses. A shared cross-device visitor list would require a deployed backend or hosted realtime service.

## Sources

Content sourced from Wikipedia and historical accounts.

## Future Enhancements

- Add more images and videos ✅
- Implement backend for contact form ✅
- Add search functionality ✅
- Include audio narrations
