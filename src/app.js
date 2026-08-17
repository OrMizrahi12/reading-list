const THEME_KEY = "reading-list-theme";
const SHELVES_KEY = "reading-list-shelves";
const SHELF_IDS = ["want", "reading", "finished", "lent"];

function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function setTheme(theme) {
  var isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  localStorage.setItem(THEME_KEY, theme);

  var toggle = document.getElementById("theme-toggle");
  toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  toggle.querySelector(".theme-toggle__icon").textContent = isDark ? "☀" : "☾";
  toggle.querySelector(".theme-toggle__label").textContent = isDark ? "Light mode" : "Dark mode";
}

document.getElementById("theme-toggle").addEventListener("click", function () {
  setTheme(getTheme() === "dark" ? "light" : "dark");
});

setTheme(localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");

const DEFAULT_SHELVES = {
  want: [
    { title: "The Ministry for the Future", author: "Kim Stanley Robinson", note: "Climate policy as a novel, recommended by Maya." },
    { title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", note: "Games, friendship, a long collaboration." },
    { title: "The Dispossessed", author: "Ursula K. Le Guin", note: "GET /search.json — 1974; Ursula after The Left Hand of Darkness; anarchy and reciprocity on Want." }
  ],
  reading: [
    { title: "A Gentleman in Moscow", author: "Amor Towles", note: "Evenings, a few chapters at a time." },
    { title: "Piranesi", author: "Susanna Clarke", note: "Starting today — a quiet house and tides I've been saving for a free weekend." }
  ],
  finished: [
    { title: "Klara and the Sun", author: "Kazuo Ishiguro", note: "Finished in March. Still thinking about the barn." },
    { title: "Project Hail Mary", author: "Andy Weir", note: "Read on the train. Could not put it down." },
    { title: "The Overstory", author: "Richard Powers", note: "Finished last winter. The trees stayed with me." },
    { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", note: "Trust built slowly across the ice still sits with me." }
  ],
  lent: [
    { title: "Circe", author: "Madeline Miller", note: "Lent it to Maya." }
  ]
};

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function assignIds(shelfData) {
  SHELF_IDS.forEach(function (shelfId) {
    shelfData[shelfId].forEach(function (book) {
      if (!book.id) {
        book.id = newId();
      }
    });
  });
  return shelfData;
}

function cloneDefaultShelves() {
  return assignIds(JSON.parse(JSON.stringify(DEFAULT_SHELVES)));
}

function loadShelves() {
  try {
    var raw = localStorage.getItem(SHELVES_KEY);
    if (!raw) {
      return cloneDefaultShelves();
    }

    var parsed = JSON.parse(raw);
    if (!parsed.want || !parsed.reading || !parsed.finished || !parsed.lent) {
      return cloneDefaultShelves();
    }

    return assignIds(parsed);
  } catch (error) {
    return cloneDefaultShelves();
  }
}

function saveShelves() {
  localStorage.setItem(SHELVES_KEY, JSON.stringify(shelves));
}

var currentQuery = "";
var shelves = loadShelves();

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMeta(book) {
  if (book.note) {
    return escapeHtml(book.author) + " - " + escapeHtml(book.note);
  }
  return escapeHtml(book.author);
}

function findBook(id) {
  for (var i = 0; i < SHELF_IDS.length; i++) {
    var shelfId = SHELF_IDS[i];
    var index = shelves[shelfId].findIndex(function (book) {
      return book.id === id;
    });

    if (index !== -1) {
      return { shelfId: shelfId, index: index, book: shelves[shelfId][index] };
    }
  }

  return null;
}

function addBook(fields) {
  var title = fields.title.trim();
  var author = fields.author.trim();
  var note = fields.note.trim();
  var shelf = fields.shelf;

  if (!title || !author) {
    return;
  }

  if (SHELF_IDS.indexOf(shelf) === -1) {
    shelf = "want";
  }

  shelves[shelf].push({
    id: newId(),
    title: title,
    author: author,
    note: note
  });

  mutateAndRender();
}

function moveBook(id, targetShelf) {
  var found = findBook(id);
  if (!found || found.shelfId === targetShelf) {
    return;
  }

  var book = shelves[found.shelfId].splice(found.index, 1)[0];
  shelves[targetShelf].push(book);
  mutateAndRender();
}

function mutateAndRender() {
  saveShelves();
  renderAll(currentQuery);
}

function matchesQuery(book, query) {
  if (!query) {
    return true;
  }

  var q = query.toLowerCase();
  return book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q);
}

function renderMoveSelect(book, shelfId) {
  var options = SHELF_IDS.map(function (id) {
    var label = id.charAt(0).toUpperCase() + id.slice(1);
    var selected = id === shelfId ? " selected" : "";
    return "<option value=\"" + id + "\"" + selected + ">" + label + "</option>";
  }).join("");

  return "<label class=\"book-row__move-label\"><span class=\"book-row__move-text\">Move</span><select class=\"book-row__move\" data-id=\"" + escapeHtml(book.id) + "\" data-shelf=\"" + shelfId + "\">" + options + "</select></label>";
}

function renderShelf(id, books, query) {
  var section = document.getElementById(id);
  var list = document.getElementById(id + "-list");
  var filtered = books.filter(function (book) {
    return matchesQuery(book, query);
  });

  section.hidden = query && filtered.length === 0;
  document.getElementById(id + "-count").textContent = filtered.length;
  list.innerHTML = filtered.map(function (book) {
    return "<li class=\"book-row\"><div class=\"book-row__content\"><span class=\"title\">" + escapeHtml(book.title) + "</span><span class=\"meta\">" + formatMeta(book) + "</span></div>" + renderMoveSelect(book, id) + "</li>";
  }).join("");
}

function renderAll(query) {
  renderShelf("want", shelves.want, query);
  renderShelf("reading", shelves.reading, query);
  renderShelf("finished", shelves.finished, query);
  renderShelf("lent", shelves.lent, query);
}

document.getElementById("add-book-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var form = event.target;

  addBook({
    title: form.elements.title.value,
    author: form.elements.author.value,
    note: form.elements.note.value,
    shelf: form.elements.shelf.value
  });

  form.reset();
});

document.querySelector("main").addEventListener("change", function (event) {
  if (!event.target.classList.contains("book-row__move")) {
    return;
  }

  var select = event.target;
  var id = select.getAttribute("data-id");
  var currentShelf = select.getAttribute("data-shelf");
  var targetShelf = select.value;

  if (targetShelf === currentShelf) {
    return;
  }

  moveBook(id, targetShelf);
});

document.getElementById("book-search").addEventListener("input", function (event) {
  currentQuery = event.target.value.trim();
  renderAll(currentQuery);
});

renderAll("");
