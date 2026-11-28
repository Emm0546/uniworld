const pageButtons = document.querySelectorAll("[data-page]");
const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll(".nav-item, .mobile-nav button");
const modal = document.getElementById("composerModal");
const postText = document.getElementById("postText");
const publishButton = document.getElementById("publishPost");
const charCount = document.getElementById("charCount");
const feedList = document.getElementById("feedList");
const toast = document.getElementById("toast");

function showPage(name) {
  pages.forEach((page) =>
    page.classList.toggle("active", page.id === `page-${name}`),
  );
  navButtons.forEach((button) => {
    const on = button.dataset.page === name;
    button.classList.toggle("active", on);
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const moreSummary = document.querySelector(".mobile-more-menu summary");
  if (moreSummary)
    moreSummary.classList.toggle(
      "active",
      ["explore", "friends", "communities", "messages", "profile"].includes(
        name,
      ),
    );
  if (name === "timetable") renderTimetable();
  window.scrollTo(0, 0);
}

pageButtons.forEach((button) =>
  button.addEventListener("click", (event) => {
    event.preventDefault();
    showPage(button.dataset.page);

    // Close the mobile More menu after a page is selected.
    const moreMenu = button.closest(".mobile-more-menu");
    if (moreMenu) moreMenu.open = false;
  }),
);

function openComposer() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => postText.focus(), 50);
}

function closeComposer() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.getElementById("openComposer").addEventListener("click", openComposer);
document
  .getElementById("openComposerInline")
  .addEventListener("click", openComposer);
document
  .getElementById("openComposerPhoto")
  .addEventListener("click", openComposer);
document
  .getElementById("closeComposer")
  .addEventListener("click", closeComposer);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeComposer();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeComposer();
});

postText.addEventListener("input", () => {
  const length = postText.value.trim().length;
  charCount.textContent = `${postText.value.length} / 500`;
  publishButton.disabled = length === 0;
});

publishButton.addEventListener("click", () => {
  const content = postText.value.trim();
  if (!content) return;

  const article = document.createElement("article");
  article.className = "post panel";

  const header = document.createElement("div");
  header.className = "post-header";
  header.innerHTML =
    '<div class="avatar avatar-blue">N</div><div class="post-author"><strong>Nasee <span class="verified-badge">✓</span></strong><small>Student · Just now</small></div><button class="more-button" aria-label="Post options">···</button>';

  const paragraph = document.createElement("p");
  paragraph.className = "post-copy";
  paragraph.textContent = content;

  const actions = document.createElement("div");
  actions.className = "post-actions";
  actions.innerHTML =
    '<button class="like-button" aria-label="Like post">♡ <span>0</span></button><button class="comment-button">◯ <span>0 comments</span></button><button class="share-button" aria-label="Share post">↗</button>';

  article.append(header, paragraph, actions);
  feedList.prepend(article);

  postText.value = "";
  charCount.textContent = "0 / 500";
  publishButton.disabled = true;

  closeComposer();
  showPage("home");
  showToast("Your post has been added to the demo feed.");
});

feedList.addEventListener("click", (event) => {
  const button = event.target.closest(".like-button");
  if (!button) return;

  const liked = button.classList.toggle("liked");
  const count = button.querySelector("span");
  const current = Number(count.textContent) || 0;

  count.textContent = liked ? current + 1 : Math.max(0, current - 1);
  button.firstChild.textContent = liked ? "♥ " : "♡ ";
});

document.querySelectorAll(".join-button").forEach((button) =>
  button.addEventListener("click", () => {
    const joined = button.classList.toggle("joined");
    button.textContent = joined ? T("✓ Joined") : T("Join community");

    showToast(
      joined
        ? "You joined this demo community."
        : "You left this demo community.",
    );
  }),
);

/* THEME: remembers the choice, follows the phone's setting on first visit. */
const metaTheme = document.querySelector('meta[name="theme-color"]');
const themeButtons = document.querySelectorAll("#themeToggle, #themeToggleTop");

function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  metaTheme.content = dark ? "#0d1524" : "#f5f8ff";
  themeButtons.forEach((b) => b.setAttribute("aria-pressed", String(dark)));
}

let storedTheme = null;
try {
  storedTheme = localStorage.getItem("uniworld.theme");
} catch (e) {}
applyTheme(
  storedTheme
    ? storedTheme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches,
);

themeButtons.forEach((button) =>
  button.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark");
    applyTheme(dark);
    try {
      localStorage.setItem("uniworld.theme", dark ? "dark" : "light");
    } catch (e) {}
    showToast(dark ? "Dark appearance enabled." : "Light appearance enabled.");
  }),
);

const searchInput = document.getElementById("exploreSearch");

if (searchInput)
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();

    document
      .querySelectorAll(
        "#page-explore .placeholder-card, #page-explore .person-card",
      )
      .forEach((card) => {
        card.hidden = query && !card.textContent.toLowerCase().includes(query);
      });
  });

let toastTimer;

function showToast(message) {
  toast.textContent = T(message);
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

/* Friend-only messages: static sample conversations for the front-end prototype. */

const conversations = {
  awa: {
    name: "Awa Koné",
    initial: "A",
    avatar: "avatar-coral",
    status: "Online · Your friend",
    messages: [
      {
        from: "received",
        text: "Hey! Are you still planning to study at the library this afternoon?",
        time: "14:32",
      },
      {
        from: "sent",
        text: "Yes! I should be there around 3. Want to join?",
        time: "14:34",
      },
      {
        from: "received",
        text: "Perfect. Are we still meeting at the library?",
        time: "14:36",
      },
    ],
  },

  ibrahim: {
    name: "Ibrahim Traoré",
    initial: "I",
    avatar: "avatar-purple",
    status: "Your friend",
    messages: [
      {
        from: "received",
        text: "I checked out the idea you told me about.",
        time: "13:10",
      },
      { from: "sent", text: "What do you think?", time: "13:14" },
      {
        from: "received",
        text: "That project idea sounds good! We should talk more about it.",
        time: "13:18",
      },
    ],
  },

  sarah: {
    name: "Sarah Kouassi",
    initial: "S",
    avatar: "avatar-gold",
    status: "Your friend",
    messages: [
      {
        from: "sent",
        text: "Here are the notes from today’s lecture.",
        time: "Yesterday",
      },
      {
        from: "received",
        text: "Thanks for sharing the notes 😊",
        time: "Yesterday",
      },
    ],
  },
};

let activeConversation = "awa";

const chatHistory = document.getElementById("chatHistory");
const chatName = document.getElementById("chatName");
const chatStatus = document.getElementById("chatStatus");
const chatAvatar = document.getElementById("chatAvatar");
const chatInput = document.getElementById("chatInput");

function renderConversation(key) {
  const conversation = conversations[key];
  if (!conversation || !chatHistory) return;

  activeConversation = key;

  chatName.innerHTML = `${conversation.name} <span class="verified-badge">✓</span>`;
  chatStatus.textContent = conversation.status;
  chatAvatar.className = `avatar ${conversation.avatar}`;
  chatAvatar.textContent = conversation.initial;

  chatHistory.innerHTML = '<div class="chat-day-label">TODAY</div>';

  conversation.messages.forEach((message) => {
    const row = document.createElement("div");
    row.className = `message-row ${message.from}`;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = message.text;

    const time = document.createElement("small");
    time.textContent = message.time;

    row.append(bubble, time);
    chatHistory.append(row);
  });

  chatHistory.scrollTop = chatHistory.scrollHeight;

  document
    .querySelectorAll(".conversation-item")
    .forEach((item) =>
      item.classList.toggle("active", item.dataset.conversation === key),
    );

  if (chatInput)
    chatInput.placeholder = `Message ${conversation.name.split(" ")[0]}...`;
}

document
  .querySelectorAll(".conversation-item")
  .forEach((item) =>
    item.addEventListener("click", () =>
      renderConversation(item.dataset.conversation),
    ),
  );

const messageSearch = document.getElementById("messageSearch");

if (messageSearch)
  messageSearch.addEventListener("input", () => {
    const query = messageSearch.value.toLowerCase();

    document.querySelectorAll(".conversation-item").forEach((item) => {
      item.hidden = !item.textContent.toLowerCase().includes(query);
    });
  });

const chatCompose = document.getElementById("chatCompose");

if (chatCompose)
  chatCompose.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = chatInput.value.trim();
    if (!text) return;

    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    conversations[activeConversation].messages.push({
      from: "sent",
      text,
      time,
    });

    renderConversation(activeConversation);
    chatInput.value = "";
  });

const newMessageButton = document.getElementById("newMessageButton");

if (newMessageButton)
  newMessageButton.addEventListener("click", () => {
    showToast(
      "You can start chats with accepted friends only. Find friends in Explore.",
    );
    showPage("explore");
  });

/* FRIEND REQUESTS — local demo state only; backend permissions are not implemented. */

const studentDirectory = [
  {
    id: "awa",
    name: "Awa Koné",
    initial: "A",
    avatar: "avatar-coral",
    course: "Licence 2 · Informatique",
    bio: "Into coding, books and finding good study spots.",
  },
  {
    id: "ibrahim",
    name: "Ibrahim Traoré",
    initial: "I",
    avatar: "avatar-purple",
    course: "Licence 3 · Business",
    bio: "Building ideas and connecting with ambitious people.",
  },
  {
    id: "sarah",
    name: "Sarah Kouassi",
    initial: "S",
    avatar: "avatar-gold",
    course: "Licence 2 · Gestion",
    bio: "Sharing notes, music and campus moments.",
  },
  {
    id: "moussa",
    name: "Moussa Diallo",
    initial: "M",
    avatar: "avatar-green",
    course: "Licence 1 · Droit",
    bio: "Football fan. Always up for a campus conversation.",
  },
  {
    id: "fatou",
    name: "Fatou Bamba",
    initial: "F",
    avatar: "avatar-blue",
    course: "Licence 3 · Communication",
    bio: "Creative mind interested in media and events.",
  },
];

let friendRequests = ["moussa", "fatou"];
let acceptedFriends = ["awa", "ibrahim", "sarah"];
let sentRequests = [];

const peopleById = (id) => studentDirectory.find((person) => person.id === id);

function personCard(person, mode) {
  const card = document.createElement("article");
  card.className = "person-card";

  const top = document.createElement("div");
  top.className = "person-card-top";

  const avatar = document.createElement("div");
  avatar.className = `avatar ${person.avatar}`;
  avatar.textContent = person.initial;

  const details = document.createElement("div");
  details.className = "person-details";

  const name = document.createElement("strong");
  name.textContent = person.name;

  const course = document.createElement("small");
  course.textContent = person.course;

  details.append(name, course);
  top.append(avatar, details);

  const bio = document.createElement("p");
  bio.className = "person-bio";
  bio.textContent = person.bio;

  const actions = document.createElement("div");
  actions.className = "person-actions";

  if (mode === "incoming") {
    const accept = document.createElement("button");
    accept.className = "person-primary";
    accept.textContent = T("Accept");

    accept.addEventListener("click", () => {
      friendRequests = friendRequests.filter((id) => id !== person.id);

      if (!acceptedFriends.includes(person.id)) acceptedFriends.push(person.id);

      renderFriends();
      showToast(`You and ${person.name} are now friends.`);
    });

    const decline = document.createElement("button");
    decline.className = "person-secondary";
    decline.textContent = T("Decline");

    decline.addEventListener("click", () => {
      friendRequests = friendRequests.filter((id) => id !== person.id);
      renderFriends();
      showToast("Friend request declined.");
    });

    actions.append(accept, decline);
  } else if (mode === "friend") {
    const message = document.createElement("button");
    message.className = "person-primary";
    message.textContent = T("Message");

    message.addEventListener("click", () => {
      showPage("messages");

      if (conversations[person.id]) renderConversation(person.id);
      else
        showToast(
          "This friend’s chat will appear here when a conversation exists.",
        );
    });

    const remove = document.createElement("button");
    remove.className = "person-secondary";
    remove.textContent = T("Remove");

    remove.addEventListener("click", () => {
      acceptedFriends = acceptedFriends.filter((id) => id !== person.id);
      renderFriends();
      showToast(`${person.name} removed from your friends.`);
    });

    actions.append(message, remove);
  } else if (mode === "sent") {
    const status = document.createElement("div");
    status.className = "person-status";
    status.textContent = T("Request sent · Pending");
    actions.append(status);
  } else {
    const status = document.createElement("div");
    status.className = "person-status";
    status.textContent = T("You are already connected");
    actions.append(status);
  }

  card.append(top, bio, actions);
  return card;
}

function fillPeopleList(elementId, ids, mode, emptyText) {
  const container = document.getElementById(elementId);
  if (!container) return;

  container.replaceChildren();

  const people = ids.map(peopleById).filter(Boolean);

  if (!people.length) {
    const empty = document.createElement("div");
    empty.className = "empty-friends";
    empty.textContent = emptyText;
    container.append(empty);
    return;
  }

  people.forEach((person) => container.append(personCard(person, mode)));
}

function renderFriends() {
  fillPeopleList(
    "friendRequestsList",
    friendRequests,
    "incoming",
    "You’re all caught up. No pending friend requests.",
  );

  fillPeopleList(
    "myFriendsList",
    acceptedFriends,
    "friend",
    "Your friends will appear here when you accept requests.",
  );

  fillPeopleList(
    "sentRequestsList",
    sentRequests,
    "sent",
    "You haven’t sent any friend requests yet.",
  );

  const requestCount = friendRequests.length;

  document.getElementById("friendRequestCount").textContent = requestCount;
  document.getElementById("requestsTabCount").textContent = requestCount;
  document.getElementById("myFriendsCount").textContent =
    acceptedFriends.length;

  renderDiscoverPeople();
}

function renderDiscoverPeople() {
  const container = document.getElementById("discoverPeopleList");
  if (!container) return;

  container.replaceChildren();

  studentDirectory.forEach((person) => {
    let mode = "discover";
    let label = "Add friend";
    let disabled = false;

    if (acceptedFriends.includes(person.id)) {
      mode = "friend";
      label = "Friends";
      disabled = true;
    } else if (friendRequests.includes(person.id)) {
      mode = "incoming";
      label = "Respond to request";
    } else if (sentRequests.includes(person.id)) {
      mode = "sent";
      label = "Request sent";
      disabled = true;
    }

    const card = personCard(person, mode);

    if (mode === "discover") {
      const button = document.createElement("button");
      button.className = "person-primary";
      button.textContent = label;

      button.addEventListener("click", () => {
        sentRequests.push(person.id);
        renderFriends();
        showToast(`Friend request sent to ${person.name}.`);
      });

      card.querySelector(".person-actions").append(button);
    } else if (mode === "sent") {
      card.querySelector(".person-actions").textContent =
        "Request sent · Pending";
    } else if (mode === "incoming") {
      card.querySelector(".person-actions").textContent =
        "Request received · View requests";
    } else {
      card.querySelector(".person-actions").textContent = T("Already friends");
    }

    container.append(card);
  });
}

document.querySelectorAll("[data-friend-tab]").forEach((tab) =>
  tab.addEventListener("click", () => {
    document
      .querySelectorAll("[data-friend-tab]")
      .forEach((item) => item.classList.toggle("active", item === tab));

    const selected = tab.dataset.friendTab;

    document.getElementById("friendRequestsSection").hidden =
      selected !== "requests";

    document.getElementById("myFriendsSection").hidden = selected !== "friends";

    document.getElementById("sentRequestsSection").hidden = selected !== "sent";
  }),
);

document
  .getElementById("findFriendsButton")
  ?.addEventListener("click", () => showPage("explore"));

renderFriends();

/* MORE MENU: close when tapping outside it. */
document.addEventListener("click", (event) => {
  const menu = document.querySelector(".mobile-more-menu[open]");
  if (menu && !menu.contains(event.target)) menu.open = false;
});

/* TIMETABLE: the week is built from today's real date (sample classes). */
const weekPlan = [
  [
    { t: "Mathematics", s: "08:00", e: "10:00", r: "Room A102", c: "" },
    {
      t: "Computer Science",
      s: "13:00",
      e: "15:00",
      r: "Lab 2",
      c: "class-blue",
    },
  ],
  [
    {
      t: "Database Systems",
      s: "10:00",
      e: "12:00",
      r: "Room B204",
      c: "class-purple",
    },
  ],
  [
    {
      t: "Introduction to Programming",
      s: "10:00",
      e: "12:00",
      r: "Room B204",
      c: "class-blue",
    },
    {
      t: "Academic English",
      s: "14:00",
      e: "16:00",
      r: "Room C105",
      c: "class-gold",
    },
  ],
  [
    {
      t: "Web Development",
      s: "08:00",
      e: "10:00",
      r: "Computer Lab",
      c: "class-green",
    },
  ],
  [
    {
      t: "Project Management",
      s: "09:00",
      e: "11:00",
      r: "Room A201",
      c: "class-purple",
    },
  ],
];

let shareNextText = "";
let selectedDay = null; // phones show one day at a time

/* WHATSAPP: UniWorld spreads through the class groups students already use. */
function shareWhatsApp(text) {
  const link = location.href.split("#")[0];
  const message = `${text}\n${T("Follow schedule changes on UniWorld:")} ${link}`;
  window.open(
    "https://wa.me/?text=" + encodeURIComponent(message),
    "_blank",
    "noopener",
  );
}

function weekText() {
  const names =
    lang === "fr"
      ? ["Lun", "Mar", "Mer", "Jeu", "Ven"]
      : ["Mon", "Tue", "Wed", "Thu", "Fri"];
  return weekPlan
    .map(
      (day, i) =>
        `${names[i]}: ` +
        day.map((c) => `${T(c.t)} ${c.s}–${c.e} (${R(c.r)})`).join(", "),
    )
    .join("\n");
}

function renderTimetable() {
  const wrap = document.querySelector(".timetable-days");
  if (!wrap) return;
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // Monday = 0
  const dayDate = (offset) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const fmt = (d, o) =>
    d.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", o);

  wrap.replaceChildren();
  if (selectedDay === null) selectedDay = dow < 5 ? dow : 0;
  const tabs = document.getElementById("dayTabs");
  tabs.replaceChildren();
  const shortNames =
    lang === "fr"
      ? ["Lun", "Mar", "Mer", "Jeu", "Ven"]
      : ["Mon", "Tue", "Wed", "Thu", "Fri"];
  shortNames.forEach((name, i) => {
    const b = document.createElement("button");
    b.className =
      "day-tab" +
      (i === selectedDay ? " active" : "") +
      (i === dow ? " today" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(i === selectedDay));
    const s = document.createElement("span");
    s.textContent = name;
    const n = document.createElement("strong");
    n.textContent = dayDate(i - dow).getDate();
    b.append(s, n);
    b.addEventListener("click", () => {
      selectedDay = i;
      renderTimetable();
    });
    tabs.append(b);
  });
  weekPlan.forEach((classes, i) => {
    const d = dayDate(i - dow);
    const day = document.createElement("article");
    day.className =
      "timetable-day" +
      (i === dow ? " today" : "") +
      (i === selectedDay ? " selected" : "");
    const title = document.createElement("h3");
    title.append(cap(fmt(d, { weekday: "long" })));
    const sub = document.createElement("small");
    sub.textContent =
      fmt(d, { day: "numeric", month: "short" }).toUpperCase() +
      (i === dow ? " · " + T("TODAY") : "");
    title.append(sub);
    day.append(title);
    classes.forEach((c) => {
      const el = document.createElement("div");
      el.className = ("timetable-class " + c.c).trim();
      const a = document.createElement("strong");
      a.textContent = T(c.t);
      const b = document.createElement("span");
      b.textContent = `${c.s} – ${c.e}`;
      const r = document.createElement("small");
      r.textContent = R(c.r);
      el.append(a, b, r);
      day.append(el);
    });
    if (!classes.length) {
      const empty = document.createElement("p");
      empty.className = "day-empty";
      empty.textContent = T("No classes");
      day.append(empty);
    }
    wrap.append(day);
  });

  const toMin = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let next = null;
  for (let off = 0; off < 8 && !next; off++) {
    const idx = (dow + off) % 7;
    if (idx > 4) continue;
    const found = weekPlan[idx].find((c) => off > 0 || toMin(c.s) > nowMin);
    if (found) next = { ...found, off };
  }
  if (next) {
    const when =
      next.off === 0
        ? T("Today")
        : next.off === 1
          ? T("Tomorrow")
          : cap(fmt(dayDate(next.off), { weekday: "long" }));
    document.querySelector("#page-timetable .timetable-next h2").textContent =
      T(next.t);
    document.querySelector(
      "#page-timetable .timetable-next p:not(.eyebrow)",
    ).textContent = `${when} · ${next.s} – ${next.e}`;
    document.querySelector("#page-timetable .timetable-location").textContent =
      `${R(next.r)} · ${T("Main campus")}`;
    shareNextText = `${T("Next class:")} ${T(next.t)} · ${when} ${next.s}–${next.e} · ${R(next.r)}`;
    document.getElementById("todayClass").textContent = T(next.t);
    document.getElementById("todayWhen").textContent =
      `${when} · ${next.s} – ${next.e}`;
    document.getElementById("todayRoom").textContent =
      `${R(next.r)} · ${T("Main campus")}`;
  }

  const todayCount = dow < 5 ? weekPlan[dow].length : 0;
  document.getElementById("todayCount").textContent = todayCount;
  const strongs = document.querySelectorAll(".timetable-summary strong");
  strongs[0].textContent = `${todayCount} ${T(todayCount === 1 ? "class" : "classes")}`;
  const reminders = document.querySelectorAll(".timetable-reminder-row").length;
  strongs[1].textContent = `${reminders} ${T(reminders === 1 ? "reminder" : "reminders")}`;
}

function setHomeDate() {
  document.querySelector("#page-home .eyebrow").textContent = new Date()
    .toLocaleDateString(lang === "fr" ? "fr-FR" : "en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
    .toUpperCase();
}
setHomeDate();
renderTimetable();

document
  .getElementById("addReminderButton")
  ?.addEventListener("click", () =>
    showToast("Adding reminders is coming in the next update."),
  );

/* NOTIFICATIONS: mark everything as read and clear the badges. */
document.getElementById("markAllReadButton")?.addEventListener("click", () => {
  document
    .querySelectorAll(".notification-unread")
    .forEach((n) => n.classList.remove("notification-unread"));
  document
    .querySelectorAll(".notification-unread-dot")
    .forEach((d) => d.remove());
  document
    .querySelectorAll('.nav-item[data-page="notifications"] .nav-count')
    .forEach((b) => (b.hidden = true));
  document.querySelector(".notification-button i")?.remove();
  showToast("All notifications marked as read.");
});

document
  .getElementById("shareNextButton")
  ?.addEventListener("click", () => shareWhatsApp(shareNextText));
document
  .getElementById("shareWeekButton")
  ?.addEventListener("click", () =>
    shareWhatsApp(T("This week's timetable:") + "\n" + weekText()),
  );
document
  .getElementById("shareUpdateButton")
  ?.addEventListener("click", () =>
    shareWhatsApp(
      T("Room change: Database Systems moves from B204 to B206 on Tuesday."),
    ),
  );
document
  .getElementById("shareEventButton")
  ?.addEventListener("click", () =>
    shareWhatsApp(T("Campus tech meetup · Saturday 3:00 PM · IUA Main campus")),
  );

setLang(lang);
