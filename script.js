const KEY = "resumeforge-data";
const $ = (selector) => document.querySelector(selector);

const simple = [
  "name", "role", "email", "phone", "location",
  "linkedin", "github", "summary", "skills"
];

const groups = {
  education: ["degree", "institute", "year"],
  projects: ["title", "tech", "description"]
};

const sample = {
  name: "Manjunath B Patil",
  role: "Computer Science Engineering Student",
  email: "yourname@example.com",
  phone: "+91 90000 00000",
  location: "Bengaluru, Karnataka",
  linkedin: "linkedin.com/in/your-profile",
  github: "github.com/your-username",
  summary: "Motivated Computer Science Engineering student interested in web development and problem solving, looking for internship opportunities to build useful software.",
  skills: "HTML, CSS, JavaScript, Java, Python, SQL, Git",
  education: [{
    degree: "B.E. Computer Science and Engineering",
    institute: "East Point College of Engineering and Technology",
    year: "2024 - 2028"
  }],
  projects: [{
    title: "Student Academic Portal",
    tech: "HTML, CSS, jQuery, PHP",
    description: "Web portal that accepts marks and shows a formatted report card."
  }]
};

// Escape user text so it cannot inject HTML into the preview.
function esc(text) {
  return String(text || "").replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c])
  );
}

function addEntry(type, values = {}) {
  const box = document.createElement("div");
  box.className = "entry";

  groups[type].forEach((key) => {
    const input = document.createElement("input");
    input.placeholder = key.charAt(0).toUpperCase() + key.slice(1);
    input.dataset.key = key;
    input.value = values[key] || "";
    box.appendChild(input);
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.textContent = "Remove";

  remove.addEventListener("click", () => {
    box.remove();
    update();
  });

  box.appendChild(remove);
  $("#" + type).appendChild(box);
}

function collect() {
  const data = {};

  simple.forEach((key) => {
    data[key] = $("#" + key).value.trim();
  });

  Object.keys(groups).forEach((type) => {
    data[type] = [
      ...document.querySelectorAll("#" + type + " .entry")
    ].map((box) => {
      const entry = {};

      box.querySelectorAll("input").forEach((i) => {
        entry[i.dataset.key] = i.value.trim();
      });

      return entry;
    });
  });

  return data;
}

function render(d) {
  const skills = d.skills.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const line = (items) =>
    items.filter(Boolean).map(esc).join(" | ");

  $("#preview").innerHTML = `
    <h2>${esc(d.name) || "Your Name"}</h2>
    <p class="role">${esc(d.role)}</p>
    <p class="contact">${line([d.email, d.phone, d.location])}</p>
    <p class="contact">${line([d.linkedin, d.github])}</p>

    <h3>Summary</h3>
    <p>${esc(d.summary)}</p>

    <h3>Education</h3>
    ${d.education.map((e) =>
      `<div class="item">
        <b>${esc(e.degree)}</b>
        <span>${line([e.institute, e.year])}</span>
      </div>`
    ).join("")}

    <h3>Projects</h3>
    ${d.projects.map((p) =>
      `<div class="item">
        <b>${esc(p.title)}</b>
        <span>${esc(p.tech)}</span>
        <p>${esc(p.description)}</p>
      </div>`
    ).join("")}

    <h3>Skills</h3>
    <div class="chips">
      ${skills.map((s) => `<i>${esc(s)}</i>`).join("")}
    </div>`;
}

function update() {
  const data = collect();

  const emailOk =
    !data.email ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);

  $("#email").classList.toggle("invalid", !emailOk);

  render(data);

  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    /* storage unavailable */
  }
}

function fill(data) {
  simple.forEach((key) => {
    $("#" + key).value = data[key] || "";
  });

  Object.keys(groups).forEach((type) => {
    $("#" + type).innerHTML = "";

    (data[type] || []).forEach((entry) => {
      addEntry(type, entry);
    });
  });

  update();
}

function load() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    /* ignore */
  }

  return sample;
}

$(".editor").addEventListener("input", update);

$("#addEdu").addEventListener("click", () => {
  addEntry("education");
  update();
});

$("#addProj").addEventListener("click", () => {
  addEntry("projects");
  update();
});

$("#theme").addEventListener("change", (e) => {
  document.body.dataset.theme = e.target.value;
});

$("#resetBtn").addEventListener("click", () => {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {
    /* ignore */
  }

  fill(sample);
});

$("#printBtn").addEventListener("click", () => window.print());

fill(load());