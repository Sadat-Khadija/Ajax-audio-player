const grid = document.getElementById("animalGrid"); // Grab the container (by id) where cards will be injected.

/*
  Animal list (max 10 cards) that powers the whole UI.
  - id: used to look up audio/image URLs (remote first, then local /audio and /images).
  - name: label shown on each card.
  - For the demo, edit this array and the cards will re-render without touching HTML.
*/
const animals = [
  { id: "lion", name: "Lion" }, // Each object: id for lookups, name for display.
  { id: "tiger", name: "Tiger" }, // Rendered one card per entry.
  { id: "elephant", name: "Elephant" }, // Keep at most 10 items for layout.
  { id: "cat", name: "Cat" },
  { id: "monkey", name: "Monkey" },
  { id: "dog", name: "Dog" },
  { id: "parrot", name: "Parrot" },
  { id: "wolf", name: "Wolf" },
];

/*
  Remote audio map (AJAX demo):
  - Keys match animal ids; values are direct, CORS-friendly MP3 URLs.
  - Load handler tries this first, then falls back to local /audio/<id>.mp3 or .wav.
  - Add/remove URLs here to point cards at any host you want to showcase.
*/
const audioUrls = {
  // Lion uses an external MP3 (Pixabay) to demonstrate AJAX to a remote host.
  lion: // Key matches animal id "lion".
    "https://cdn.pixabay.com/download/audio/2025/11/28/audio_a83280ddfa.mp3?filename=powerful-lion-roar-sound-effect-high-quality-sfx-444190.mp3", // Remote MP3 URL.
  wolf: // Remote wolf howl URL.
    "https://cdn.pixabay.com/download/audio/2025/06/13/audio_ae6f756e2b.mp3?filename=wolf-howl-359873.mp3",
  parrot: // Remote parrot sound URL.
    "https://cdn.pixabay.com/download/audio/2022/03/15/audio_e79ebaf504.mp3?filename=parrots-88486.mp3",
  dog: // Remote dog bark URL.
    "https://cdn.pixabay.com/download/audio/2025/12/12/audio_6608542e46.mp3?filename=dog-bark-sound-450454.mp3",
  monkey: // Remote monkey sound URL.
    "https://cdn.pixabay.com/download/audio/2022/12/06/audio_8b07d5599d.mp3?filename=monkey-128368.mp3",
  cat: // Remote cat meow URL.
    "https://cdn.pixabay.com/download/audio/2025/09/15/audio_97518e4c2e.mp3?filename=cat-meow-401729.mp3",
  elephant: // Remote elephant sound URL.
    "https://cdn.pixabay.com/download/audio/2021/08/04/audio_19faff7fe5.mp3?filename=elephant-trumpets-growls-6047.mp3",
  tiger: // Remote tiger sound URL.
    "https://cdn.pixabay.com/download/audio/2024/03/13/audio_f7d9e8193a.mp3?filename=tiger-attack-195840.mp3",
}; // Map: animal id -> remote MP3 URL.

/*
  Remote image map (optional):
  - If present, a card uses this URL; otherwise it loads /images/<id>.jpg.
  - If loading fails, a generated SVG placeholder is shown so the UI never breaks.
*/
const imageUrls = {
  lion: // Lion photo URL.
    "https://cdn.pixabay.com/photo/2023/06/29/10/33/lion-8096155_1280.png",
  tiger: // Tiger photo URL.
    "https://cdn.pixabay.com/photo/2016/05/02/12/58/tiger-1367197_1280.jpg",
  elephant: // Elephant photo URL.
    "https://cdn.pixabay.com/photo/2016/05/28/08/32/elephant-1421167_1280.jpg",
  cat: "https://cdn.pixabay.com/photo/2015/11/16/14/43/cat-1045782_1280.jpg", // Cat photo URL.
  monkey:
    "https://cdn.pixabay.com/photo/2022/09/17/17/54/monkey-7461483_1280.jpg", // Monkey photo URL.
  dog: "https://cdn.pixabay.com/photo/2018/03/18/18/06/australian-shepherd-3237735_1280.jpg", // Dog photo URL.
  parrot:
    "https://cdn.pixabay.com/photo/2024/12/28/03/20/parrot-9295172_1280.jpg", // Parrot photo URL.
  wolf: "https://cdn.pixabay.com/photo/2018/03/19/21/46/wolf-3241382_1280.jpg", // Wolf photo URL.
}; // Map: animal id -> remote image URL.

const objectUrls = {}; // Tracks blob URLs per animal id so we can revoke old ones when reloading.

/*
  placeholderImage(label):
  - Returns a tiny inline SVG data URL that prints the animal name on a gradient.
  - Used when both remote and local image sources fail, to avoid broken-image icons.
*/
const placeholderImage = (label) => {
  const safeLabel = encodeURIComponent(label); // Encode label so it’s safe inside the data URL.
  // Build an inline SVG string and return it as a data URL to avoid extra network requests.
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='160' viewBox='0 0 240 160'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%23f5a623'/><stop offset='100%' stop-color='%23f76b1c'/></linearGradient></defs><rect width='240' height='160' fill='url(%23g)'/><text x='50%' y='52%' text-anchor='middle' font-family='Arial, sans-serif' font-size='22' fill='white' dy='.35em'>${safeLabel}</text></svg>`;
};

/*
  fetchAudioBlob(url, onProgress):
  - Uses XMLHttpRequest (classic AJAX) with responseType "blob" to download audio.
  - Attaches onprogress so the demo can show percent complete when Content-Length is provided.
  - Resolves with the Blob on HTTP 2xx; rejects on HTTP errors or network failures.
  - XHR is used instead of fetch() so progress events fire without extra work.
*/
function fetchAudioBlob(url, onProgress) { // url: string to fetch; onProgress: optional percent callback.
  return new Promise((resolve, reject) => { // Wrap XHR in a Promise for async/await use.
    const xhr = new XMLHttpRequest(); // Create XHR instance.
    xhr.open("GET", url, true); // Configure GET request to provided URL, async=true.
    xhr.responseType = "blob"; // Expect a binary blob response (audio file).

    xhr.onprogress = (e) => { // Progress handler for streaming updates.
      if (e.lengthComputable && typeof onProgress === "function") { // lengthComputable=true means the browser knows total bytes; guard callback.
        const percent = Math.round((e.loaded / e.total) * 100); // e.loaded = bytes received so far, e.total = full size -> percent.
        onProgress(percent); // Report progress to caller.
      }
    };

    xhr.onload = () => { // Fires when request completes successfully or with an HTTP error.
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response); // Resolve with blob on 2xx.
      else reject(new Error("HTTP error: " + xhr.status)); // Reject otherwise.
    };

    xhr.onerror = () => reject(new Error("Network error")); // Reject on network failure.
    xhr.send(); // Send the request.
  });
}

/*
  buildCard(animal):
  - Creates a full card: image (remote > local > placeholder), title, status text, progress bar,
    Load and Play buttons, and an <audio> element.
  - Wires handlers:
      Load: disable buttons, assemble candidate URLs (external, mp3, wav), try each with
      fetchAudioBlob and progress updates, then feed the audio element via URL.createObjectURL.
      Play: call audio.play() when enabled.
  - Returns the ready-to-append DOM node.
*/
function buildCard(animal) { // animal: { id, name } describing one card’s content.
  const card = document.createElement("article"); // Create card wrapper.
  card.className = "card"; // Apply styling class.

  const img = document.createElement("img"); // Create image element.
  img.alt = `${animal.name} photo`; // Set accessible alt text.
  img.src = imageUrls[animal.id] || `images/${animal.id}.jpg`; // Prefer remote image, else local.
  img.loading = "lazy"; // Defer loading until in view.
  img.onerror = () => { // If image fails to load...
    img.src = placeholderImage(animal.name); // ...swap to placeholder SVG.
    img.onerror = null; // Prevent infinite loop.
  };

  const title = document.createElement("h2"); // Title element.
  title.textContent = animal.name; // Show animal name.

  const status = document.createElement("p"); // Status text.
  status.className = "status"; // Style hook.
  status.textContent = "Waiting to load voice"; // Initial status.

  const progress = document.createElement("progress"); // Progress bar.
  progress.max = 100; // Max value 100%.
  progress.value = 0; // Start at 0.

  const controls = document.createElement("div"); // Wrapper for buttons.
  controls.className = "controls"; // Style hook.

  const loadBtn = document.createElement("button"); // Load button.
  loadBtn.type = "button"; // Ensure no form submission.
  loadBtn.textContent = "Load voice (AJAX)"; // Button label.
  loadBtn.className = "btn btn-load"; // Style classes.

  const playBtn = document.createElement("button"); // Play button.
  playBtn.type = "button"; // Prevent form submit.
  playBtn.textContent = "Play"; // Button label.
  playBtn.className = "btn btn-play"; // Style classes.
  playBtn.disabled = true; // Disabled until audio is loaded.

  const audioEl = document.createElement("audio"); // Audio element.
  audioEl.controls = true; // Show default controls.
  audioEl.preload = "none"; // Avoid preloading until requested.

  controls.appendChild(loadBtn); // Add load button to controls.
  controls.appendChild(playBtn); // Add play button to controls.

  card.appendChild(img); // Add image to card.
  card.appendChild(title); // Add title to card.
  card.appendChild(status); // Add status text.
  card.appendChild(progress); // Add progress bar.
  card.appendChild(controls); // Add control buttons.
  card.appendChild(audioEl); // Add audio element.

  loadBtn.addEventListener("click", async () => { // Wire click to start AJAX load.
    /* Load flow:
       1) Update UI and disable buttons to show work in progress.
       2) Build a priority list of sources: external URL (if any) -> /audio/<id>.mp3 -> /audio/<id>.wav.
       3) Loop through sources, calling fetchAudioBlob; stop at the first that succeeds.
       4) Create an object URL for the Blob, bind it to the <audio>, show success, enable Play.
       5) On errors, show a friendly message; always re-enable Load in finally.
    */
    status.textContent = "Downloading..."; // Show working status.
    progress.value = 0; // Reset progress bar.
    loadBtn.disabled = true; // Prevent re-click while loading.
    playBtn.disabled = true; // Keep play disabled until success.

    if (objectUrls[animal.id]) { // If a blob URL exists for this animal...
      URL.revokeObjectURL(objectUrls[animal.id]); // Release the old blob URL.
      delete objectUrls[animal.id]; // Remove tracking entry.
    }

    try {
      const candidates = [ // Build prioritized list of audio sources.
        audioUrls[animal.id], // External URL if defined.
        `audio/${animal.id}.mp3`, // Local MP3 path.
        `audio/${animal.id}.wav`, // Local WAV path.
      ].filter(Boolean); // Drop any undefined entries.

      let blob; // Holds the successful audio blob.
      let lastError; // Stores last error if all fail.

      for (const candidate of candidates) { // Try each candidate in order.
        try {
          blob = await fetchAudioBlob(candidate, (percent) => { // Attempt AJAX fetch.
            progress.value = percent; // Update progress bar.
          });
          break; // Stop loop on first success.
        } catch (err) {
          lastError = err; // Remember error and continue to next candidate.
        }
      }

      if (!blob) throw lastError || new Error("No audio source found"); // Fail if none worked.

      const url = URL.createObjectURL(blob); // Turn blob into object URL.
      objectUrls[animal.id] = url; // Track URL for cleanup.
      audioEl.src = url; // Point audio element to the object URL.

      status.textContent = "Loaded ✔️"; // Success message.
      playBtn.disabled = false; // Enable play button.
    } catch (err) {
      console.error(err); // Log error for debugging.
      status.textContent =
        "Failed to load (missing file or blocked by browser) ❌"; // User-friendly error.
    } finally {
      loadBtn.disabled = false; // Always re-enable load button.
    }
  });

  playBtn.addEventListener("click", () => { // Wire click to play the loaded audio.
    /* Play flow: attempt audio playback; ignore the promise rejection if the user clicks too early. */
    audioEl.play().catch(() => {}); // Start playback, swallow errors (e.g., not loaded yet).
  });

  return card; // Return the completed card node.
}

/*
  Render loop:
  - Slice protects against accidental over-10 entries; builds and appends a card per animal.
  - Keeping rendering at the bottom keeps the file read-friendly for demos: data at top,
    helpers in the middle, render kickoff at the end.
*/
animals.slice(0, 10).forEach((animal) => { // Render only the first 10 animals to match the UI limit.
  const card = buildCard(animal); // Build a card for this animal.
  grid.appendChild(card); // Append card into the grid.
});
