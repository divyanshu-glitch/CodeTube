# CodeTube — Learn. Code. Grow.

A static programming study app for [Apna College](https://www.youtube.com/@ApnaCollegeOfficial) and [CodeWithHarry](https://www.youtube.com/@CodeWithHarry). It uses HTML, CSS, browser JavaScript, inline SVG, a decorative HTML canvas, Inter from Google Fonts, YouTube Data API v3 and the YouTube IFrame Player API. No package installation or build step is required for the app.

## Run locally

1. Extract the ZIP. Open the **CodeTube** folder itself in VS Code. Keep the three HTML files together and preserve the assets folder.
2. Install [Live Server by Ritwick Dey](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) from Extensions.
3. Right-click `index.html` and choose **Open with Live Server**. Check the host and port in the address bar. For example, it may open `http://127.0.0.1:5500/index.html`.
4. Without a key, try the roadmap checklists, local follows, theme and dashboard. The app intentionally supplies no sample videos or channel statistics.
5. Set up the key below. Use **Connect YouTube** on Home or **Local profile → YouTube API settings**. The app verifies one channel before saving the key in sessionStorage for this tab. Reloading preserves the session. Use **Forget session key** to remove it.

If you already have Python 3, an alternative local server is `python -m http.server 5173 --bind 127.0.0.1` from the CodeTube directory. Open [the local homepage](http://127.0.0.1:5173/). Match the origin in your Google settings. Avoid file URLs because referrer checks and the player require an HTTP or HTTPS origin.

## Create and restrict a Google API key

1. Sign in to [Google Cloud Console](https://console.cloud.google.com/). Use the project selector, choose **New project**, name it CodeTube, create it and select it.
2. Visit [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) in that project and select **Enable**.
3. Open [APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials). Choose **Create credentials → API key**. Give this browser key a clear name.
4. Under **Application restrictions**, choose **Websites**. Add only origins you actually use, with a path wildcard. Examples include `http://127.0.0.1:5500/*`, `http://localhost:5500/*` and `http://127.0.0.1:5173/*`. Localhost and 127.0.0.1 are distinct hosts. A port change is also a different origin.
5. Under **API restrictions**, choose **Restrict key** and select **YouTube Data API v3** only. Save and allow time for propagation.
6. Paste the restricted key into the running app. No Google password, OAuth client secret or service account is needed.

For a local development copy, you may instead set the empty `apiKey` string in `config.js` to the restricted key and reload. A session key takes precedence over that value. Remove any configured key before sharing, committing or deploying. For a configured key, clear the field in the file to disable it.

**Security boundary** — Every browser key is visible in DevTools, including keys injected by a static build. The client uses the X-Goog-Api-Key request header and omits the key from cache names and links. Neither restrictions nor sessionStorage can hide the key from a person using the client. Use separate development and hosting keys. Rotate exposed credentials and check usage. Never store private credentials here.

For production with a shared quota, implement a server-side proxy. Store the secret in server configuration, permit only the two channel IDs and the needed read endpoints, validate parameters, rate-limit users, cache shared results and restrict the server key appropriately. Change the request function and client setup checks to use that proxy. The supplied static app does not include a backend.

## Using CodeTube

- **Search** — Press `/` to focus search. Type a title, channel, language or topic. Use the arrow keys and Enter to pick a suggestion. Escape closes the menu. Typing costs no API quota. Explicitly select **Search both channel archives** for a broader YouTube relevance search.
- **Browse** — Filter by topic, sort, or open a channel. Explore and Videos expose **Load older uploads** when another page exists. Filters and sorting apply to the loaded set. Load more to enlarge it. Live and scheduled events have separate views. Notifications show broadcasts and recent uploads from locally followed channels.
- **Playlists** — Choose a programming playlist to see its eligible lessons in playlist order. A playlist's public item count can include inaccessible or off-topic items. Use **Load more lessons** for its next page.
- **Watch** — The official player controls playback, captions, fullscreen, volume, speed and available quality settings. YouTube determines the controls for each device and video. Embedding restrictions, regional limits and sign-in gates may prevent playback. Use **Watch on YouTube** when needed. Share copies the original YouTube URL or provides a selectable link.
- **Roadmaps** — Choose Web Development, Python, DSA or AI & Machine Learning. Select a step to see matching loaded lessons and use the optional search to find more on both channels. Save a course to pin it in the dashboard. Complete or reopen each step independently. Watching one lesson does not certify a whole topic.
- **Dashboard** — Continue unfinished lessons, review history, completed videos, saved roadmaps and personal notes. Save a blank note to remove it. A lesson can be marked complete manually or at the end of playback. Roadmap percentages use completed steps divided by total steps.
- **Study time** — The app samples playing time roughly every five seconds and on state changes. Seeking ahead does not add the skipped time. A streak counts consecutive local calendar days with recorded playback through today or yesterday. Weekly activity covers today and six prior days. Sleeping devices, timer throttling and blocked players can reduce recorded time. External playback cannot be measured.

Likes, follows, bookmarks, watch history, Watch Later, notes, search history and progress are **browser-only**. They do not change your YouTube account. This version has one local profile per origin. Other devices, ports, private windows and browsers use separate data. Clearing site data removes the local records, including notes. Avoid sensitive notes on shared devices. The profile menu can clear search history.

## Data and quota

- `channels.list` resolves each official handle with `forHandle` and reads the uploads playlist, profile, public subscriber count and optional banner.
- `playlistItems.list` checks the latest page on load and follows `nextPageToken` on demand. The default page size is 25 per channel. `videos.list` batches up to 50 IDs for metadata, status, statistics, durations and live details. A Map keyed by the YouTube video ID prevents duplicate catalog records. The same lesson may qualify for several home sections.
- Channel ownership and public status are checked again on individual videos. Title-based topic rules exclude unrelated material and may miss lessons with vague titles. Missing thumbnails and hidden statistics do not receive invented replacements. Search results are limited by YouTube indexing and the programming filter.
- `playlists.list` supplies public playlists. `search.list` with video type and live or upcoming event filters discovers public broadcasts. Premieres appear only if exposed publicly by YouTube. Unannounced videos cannot be discovered. Refresh to check for uploads. No background polling runs.
- Channel and playlist metadata cache for six hours. Video batches cache for ten minutes, older playlist pages for thirty minutes and explicit topic searches for one day. Broadcast discovery caches for fifteen minutes by default. The newest upload page and the selected watch video are requested fresh. Storage is bounded and cache eviction leaves learning records alone.
- A cold catalog load can use four broadcast searches across both channels. An explicit archive or step search can use two. The watch page skips the broadcast searches. You can raise `eventCacheMinutes` in config.js to reduce discovery requests. Caches are per browser and origin. Repeated visitors do not share a cache across devices.
- Check [Google Cloud quotas](https://console.cloud.google.com/iam-admin/quotas) and the [current quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost). Monitor search separately from the general daily units. Additional pages and failed requests can consume quota. For widespread use, set usage alerts, avoid repeated refreshes and request more quota through the official process when needed.

## GitHub Pages

1. Leave `apiKey: ''` in config.js. Keep the key out of Git history. If a key has already been committed, revoke or rotate it. Merely deleting a later copy does not protect the old key.
2. Create a GitHub repository. Commit the **contents** of CodeTube at the root of the main branch, including assets/logo.svg. The root should contain index.html. All local references are relative, so a project subdirectory works.
3. Under **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select **main**, choose **/(root)** and save.
4. Open the HTTPS URL GitHub displays. For a project site it typically looks like `https://USERNAME.github.io/REPOSITORY/`. Restrict a browser key to the exact host, such as `https://USERNAME.github.io/*`. A cross-origin referrer may contain only the origin. A shared host restriction can allow other projects on the same host. Use a dedicated domain if this matters.
5. Test setup, a lesson, and a direct channel link. Keep session setup for a static deployment where each user supplies a restricted key. For a shared credential use the backend design above. GitHub Pages serves static files and cannot hide secrets in client code.

## Troubleshooting and verification

| Symptom | Check |
| --- | --- |
| Key rejected | Confirm project, API, referrer host, scheme, port, restrictions and propagation. Verify a key for this browser origin. |
| No broadcasts | Both channels may be offline. Check for an API error or wait for cache expiry. |
| No results | Clear filters, load older uploads or explicitly search the archives. Newly indexed videos can take time to appear. |
| Player error 153 | Serve via HTTP or HTTPS with an origin referrer. Check privacy extensions. The app uses strict-origin-when-cross-origin. |
| Player blocked | Use the original link. The creator or YouTube can restrict embeds. |
| Progress missing | Check browser storage permissions and confirm you are using the same origin. |

After setup, verify both channel pages, load an older page, sort and filter the catalog, open a playlist, play and pause a lesson, write a note, like and bookmark it, reload and confirm progress. Inspect both wide and narrow layouts. Try the menu, keyboard search, light mode and all four roadmaps. Test quota and restricted-video messages separately from ordinary playback.

## File guide

| File | Responsibility |
| --- | --- |
| index.html | Home, discovery, local library, dashboard and roadmap routes |
| watch.html | Dedicated watch document and player integration |
| channel.html | Channel-specific document and tabs |
| style.css | Layout, components, theme tokens, breakpoints and motion preferences |
| script.js | Navigation, rendering, illustration, search and local learning state |
| api.js | Public YouTube client, classification, response caching and pagination |
| player.js | IFrame API lifecycle, timing and playback fallback |
| config.js | Channel handles, restricted key option and cache settings |
| assets/logo.svg | CodeTube brand mark and favicon |
| README.md | Setup, operation and deployment |

## References

[Google key security](https://cloud.google.com/docs/authentication/api-keys-best-practices) · [Channel lookup](https://developers.google.com/youtube/v3/docs/channels/list) · [Playlist items](https://developers.google.com/youtube/v3/docs/playlistItems/list) · [Video metadata](https://developers.google.com/youtube/v3/docs/videos/list) · [Search](https://developers.google.com/youtube/v3/docs/search/list) · [IFrame Player API](https://developers.google.com/youtube/iframe_api_reference) · [GitHub Pages publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
