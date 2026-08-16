const THEME_KEY = "reading-list-theme";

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

setTheme(getTheme());

const shelves = {
  want: [
    { title: "Piranesi", author: "Susanna Clarke", note: "A house of tides. Waiting for a quiet weekend." },
    { title: "The Ministry for the Future", author: "Kim Stanley Robinson", note: "Climate policy as a novel, recommended by Maya." },
    { title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", note: "Games, friendship, a long collaboration." }
  ],
  reading: [
    { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", note: "Halfway through the journey across the ice." },
    { title: "A Gentleman in Moscow", author: "Amor Towles", note: "Evenings, a few chapters at a time." }
  ],
  finished: [
    { title: "Klara and the Sun", author: "Kazuo Ishiguro", note: "Finished in March. Still thinking about the barn." },
    { title: "Project Hail Mary", author: "Andy Weir", note: "Read on the train. Could not put it down." },
    { title: "The Overstory", author: "Richard Powers", note: "Finished last winter. The trees stayed with me." }
  ]
};

function renderShelf(id, books) {
  const list = document.getElementById(id + "-list");
  list.innerHTML = books.map(function (book) {
    return "<li><span class=\"title\">" + book.title + "</span><span class=\"meta\">" + book.author + " - " + book.note + "</span></li>";
  }).join("");
}

renderShelf("want", shelves.want);
renderShelf("reading", shelves.reading);
renderShelf("finished", shelves.finished);
