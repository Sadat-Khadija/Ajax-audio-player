# AJAX Animal Voices Demo

Reference sheet of the DOM, events, array, object, network, promise, string, math, and debugging APIs used in this project, with quick descriptions and examples.

## 1️⃣ DOM SELECTION & CREATION METHODS
- **document.getElementById(id)**: Finds one HTML element by its id. Used for accessing containers, updating text, adding event listeners. Example: `document.getElementById("app");`
- **document.createElement(tagName)**: Creates a new HTML element in memory (not visible yet). Used for dynamic UIs, cards, buttons, lists, components without writing HTML. Example: `document.createElement("div");`
- **element.appendChild(child)**: Inserts one element inside another element. Used for building layouts, nesting UI elements. Example: `parent.appendChild(child);`

## 2️⃣ EVENT-RELATED METHODS
- **addEventListener(event, callback)**: Listens for events like clicks, input, load, etc. Used for buttons, forms, keyboard and mouse interactions. Example: `button.addEventListener("click", () => {});`
- **audio.play()**: Starts media playback. Used for audio players, video players, media apps. Returns a Promise (can fail due to browser rules).

## 3️⃣ ARRAY METHODS
- **Array.prototype.forEach(callback)**: Runs a function once per item in an array. Used for rendering lists, logging data, applying actions to items. Example: `items.forEach(item => console.log(item));`
- **Array.prototype.slice(start, end)**: Returns a copy of part of an array. Used for limiting results, pagination, protecting original arrays. Example: `array.slice(0, 10);`
- **Array.prototype.filter(callback)**: Removes unwanted items from an array. Used for cleaning data, removing undefined/null/false values. Example: `array.filter(Boolean);`

## 4️⃣ OBJECT METHODS / UTILITIES
- **URL.createObjectURL(blob)**: Turns a Blob or File into a temporary usable URL. Used for playing downloaded audio/video, previewing uploaded images, local file handling.
- **URL.revokeObjectURL(url)**: Frees memory used by an object URL. Used for preventing memory leaks, cleaning up large files.

## 5️⃣ NETWORK / AJAX METHODS
- **XMLHttpRequest()**: Creates an object that can send HTTP requests. Used for AJAX requests, uploads, downloads, progress tracking.
- **xhr.open(method, url, async)**: Configures the HTTP request. Used for GET, POST, PUT, DELETE requests.
- **xhr.send()**: Sends the request to the server. Important: nothing happens until `send()` is called.

## 6️⃣ PROMISE METHODS
- **new Promise((resolve, reject) => {})**: Wraps async work and lets you return results later. Used for AJAX, timers, file operations, async APIs.
- **resolve(value)**: Marks the Promise as successful.
- **reject(error)**: Marks the Promise as failed.
- **async / await**: Makes asynchronous code read like normal code. Used for cleaner async logic and easier error handling.

## 7️⃣ STRING & ENCODING METHODS
- **encodeURIComponent(string)**: Makes a string safe to use inside URLs. Used for query strings, data URLs, preventing broken URLs.

## 8️⃣ MATH METHODS
- **Math.round(number)**: Rounds a number to the nearest integer. Used for percentages, UI numbers, display values.

## 9️⃣ CONSOLE & DEBUGGING
- **console.error(value)**: Prints errors in the browser console. Used for debugging, error tracking, development logging.

## 🔟 BUILT-IN BROWSER PROPERTIES (not methods, but important)
- **e.loaded**: Bytes transferred so far.
- **e.total**: Total bytes expected.
- **e.lengthComputable**: Whether progress percentage is possible.
