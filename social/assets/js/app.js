(function () {
  var DIRECTORY = [
    { username: "alexmorgan", name: "Alex Morgan", avatar: "assets/images/avatar-alex.jpg", note: "Product designer", followers: "1,284", following: "312", posts: "36", bio: "Product designer.\nWalking cities and collecting light.", website: "alexmorgan.design", email: "alex@social.app" },
    { username: "maya.chen", name: "Maya Chen", avatar: "assets/images/avatar-maya.jpg", note: "Followed by jordan.lee", followers: "48.2k", following: "401", posts: "128", bio: "Cities, trains, late light.\nLisbon for now.", website: "mayachen.co", verified: true },
    { username: "jordan.lee", name: "Jordan Lee", avatar: "assets/images/avatar-jordan.jpg", note: "Coffee and kitchens", followers: "12.4k", following: "280", posts: "86", bio: "Roaster upstairs, kitchen downstairs.", website: "jordanlee.kitchen" },
    { username: "lena.okoye", name: "Lena Okoye", avatar: "assets/images/avatar-lena.jpg", note: "Coastal film", followers: "90.1k", following: "166", posts: "210", bio: "Film stills from the water's edge.", website: "lenaokoye.com", verified: true },
    { username: "noah.kline", name: "Noah Kline", avatar: "assets/images/avatar-noah.jpg", note: "Suggested for you", followers: "3,402", following: "510", posts: "54", bio: "Sunday cooking, weekday walks." },
    { username: "sofia.alves", name: "Sofia Alves", avatar: "assets/images/avatar-sofia.jpg", note: "Atelier notes", followers: "22.8k", following: "340", posts: "143", bio: "Clothes cut slowly.\nStudio in Porto.", website: "sofia-alves.com" },
    { username: "ethan.brooks", name: "Ethan Brooks", avatar: "assets/images/avatar-ethan.jpg", note: "Night drives", followers: "8,910", following: "190", posts: "77", bio: "Short films shot from the passenger seat." },
    { username: "aria.patel", name: "Aria Patel", avatar: "assets/images/avatar-aria.jpg", note: "New to SOCIAL", followers: "640", following: "88", posts: "19", bio: "Gardens, markets, sketchbooks." },
    { username: "leo.martin", name: "Leo Martin", avatar: "assets/images/avatar-leo.jpg", note: "Architecture", followers: "15.6k", following: "220", posts: "98", bio: "Rooms, streets, and the light between them.", website: "leomartin.studio" },
    { username: "priya.shah", name: "Priya Shah", avatar: "assets/images/avatar-priya.jpg", note: "Follows you", followers: "5,221", following: "301", posts: "61", bio: "Table settings and travel notes." },
    { username: "sam.okonkwo", name: "Sam Okonkwo", avatar: "assets/images/avatar-sam.jpg", note: "Suggested for you", followers: "2,104", following: "455", posts: "40", bio: "Music, nights out, quiet mornings." },
    { username: "nina.berg", name: "Nina Berg", avatar: "assets/images/avatar-nina.jpg", note: "Popular", followers: "31.4k", following: "198", posts: "176", bio: "Portraits with the window open.", verified: true }
  ];

  var COMMENTS = {
    p1: [
      { user: "jordan.lee", text: "The light in this is unreal.", time: "1h" },
      { user: "noah.kline", text: "Sending this to everyone who needs a trip.", time: "54m" }
    ],
    p2: [
      { user: "sofia.alves", text: "That cardamom note sounds perfect.", time: "3h" }
    ],
    p3: [
      { user: "maya.chen", text: "I can hear how quiet it was.", time: "5h" }
    ],
    p4: [
      { user: "priya.shah", text: "Three hours well spent.", time: "6h" }
    ],
    p5: [
      { user: "lena.okoye", text: "The pocket move makes the whole coat.", time: "1d" }
    ],
    p6: [
      { user: "sam.okonkwo", text: "The score on this drive is stuck in my head.", time: "1d" }
    ],
    r1: [{ user: "aria.patel", text: "Play this again.", time: "3h" }],
    r2: [{ user: "leo.martin", text: "The framing is so calm.", time: "6h" }],
    r3: [{ user: "nina.berg", text: "Need this energy tomorrow.", time: "1d" }],
    r4: [{ user: "ethan.brooks", text: "Saved for the weekend.", time: "2d" }]
  };

  var ABOUT = {
    about: ["SOCIAL is a frontend demo of a photo-sharing product.", "Nothing you do here is stored on a server. A few interactions stay in this browser only, so the pages can feel alive before a backend exists."],
    help: ["You can move through the feed, explore, reels, messages, notifications, a profile, and settings.", "Create a post, like a photo, follow someone, or send a message. Those actions are saved locally for this demo."],
    privacy: ["Likes, follows, messages, and profile edits stay in local storage on this device.", "Log out clears the demo session. Clearing this site's data in the browser removes the rest."],
    terms: ["This is a design prototype for frontend development.", "It is not connected to Instagram, and it does not create a real account."],
    locations: ["Places named in the feed are part of the sample captions.", "The photographs are stock images saved in this project."],
    language: ["The interface is written in English.", "You can save a language preference in Settings. The copy stays in English in this demo."]
  };

  var createFile = null;
  var createUrl = "";
  var createStep = 1;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function readStore(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function controlState() {
    var saved = readStore("social_control", {});
    return {
      announcement: saved.announcement || "",
      maintenance: !!saved.maintenance,
      signups: saved.signups !== false,
      hidden: saved.hidden || [],
      featured: saved.featured || [],
      captions: saved.captions || {},
      users: saved.users || {},
      removedComments: saved.removedComments || []
    };
  }

  function userFlags(username) {
    return controlState().users[username] || {};
  }

  function isSuspended(username) {
    return !!userFlags(username).suspended;
  }

  function directoryUser(username) {
    var found = null;
    for (var i = 0; i < DIRECTORY.length; i++) {
      if (DIRECTORY[i].username === username) found = DIRECTORY[i];
    }
    if (!found) return null;
    var copy = Object.assign({}, found);
    var flags = userFlags(username);
    if (typeof flags.verified === "boolean") copy.verified = flags.verified;
    if (flags.suspended) copy.suspended = true;
    return copy;
  }

  function currentUser() {
    var session = readStore("social_session", null);
    var edits = readStore("social_profile", {});
    var username = (session && session.username) || edits.username || "alexmorgan";
    var base = directoryUser(username) || {
      username: username,
      name: (session && session.name) || username,
      avatar: "assets/images/avatar-alex.jpg",
      bio: "",
      website: "",
      email: "",
      followers: "1",
      following: "0",
      posts: "0"
    };
    var merged = Object.assign({}, base);
    var ownsEdits = !session || !edits.username || edits.username === username;
    if (ownsEdits) {
      ["name", "bio", "website", "email", "avatar"].forEach(function (key) {
        if (edits[key]) merged[key] = edits[key];
      });
    }
    merged.username = username;
    return merged;
  }

  function formatCount(n) {
    n = Number(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "m";
    if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return n.toLocaleString("en-US");
  }

  function toast(message) {
    var wrap = $("#toasts");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "toasts";
      wrap.className = "toast-wrap";
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    var item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    wrap.appendChild(item);
    setTimeout(function () { item.remove(); }, 2600);
  }

  function lockScroll() { document.body.classList.add("no-scroll"); }
  function unlockScroll() {
    if (!document.querySelector(".overlay:not([hidden]), .story-viewer:not([hidden])")) {
      document.body.classList.remove("no-scroll");
    }
  }

  function openOverlay(el) {
    if (!el) return;
    el.hidden = false;
    lockScroll();
  }

  function closeOverlay(el) {
    if (!el) return;
    el.hidden = true;
    unlockScroll();
  }

  function applyMe() {
    var me = currentUser();
    $all("[data-me='avatar']").forEach(function (img) {
      img.src = me.avatar;
      img.alt = me.name;
    });
    $all("[data-me='name']").forEach(function (el) { el.textContent = me.name; });
    $all("[data-me='username']").forEach(function (el) { el.textContent = me.username; });
  }

  function markLoaded(img) {
    function done() { img.classList.add("is-loaded"); }
    if (img.complete && img.naturalWidth) done();
    else img.addEventListener("load", done, { once: true });
  }

  function likedSet() { return readStore("social_likes", []); }
  function savedItems() { return readStore("social_saves", []); }
  function followList() { return readStore("social_follows", []); }

  function paintLike(root) {
    var on = likedSet().indexOf(root.dataset.id) !== -1;
    var btn = $(".like-btn", root);
    if (!btn) return;
    btn.classList.toggle("is-liked", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    var icon = $("i", btn);
    if (icon) icon.className = on ? "bi bi-heart-fill" : "bi bi-heart";
    var count = $(".js-like-count", root);
    if (!count) return;
    var total = Number(count.dataset.base || 0) + (on ? 1 : 0);
    count.textContent = formatCount(total);
  }

  function paintSave(root) {
    var on = savedItems().some(function (item) { return item.id === root.dataset.id; });
    var btn = $(".save-btn", root);
    if (!btn) return;
    btn.classList.toggle("is-saved", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    var icon = $("i", btn);
    if (icon) icon.className = on ? "bi bi-bookmark-fill" : "bi bi-bookmark";
  }

  function paintFollow(btn) {
    var on = followList().indexOf(btn.dataset.user) !== -1;
    btn.classList.toggle("is-following", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = on ? "Following" : "Follow";
    if (btn.classList.contains("button") && !btn.classList.contains("button-light")) {
      btn.classList.toggle("button-primary", !on);
      btn.classList.toggle("button-muted", on);
    }
  }

  function paint(root) {
    var nodes = [];
    if (root && root.dataset && root.dataset.id) nodes.push(root);
    $all("[data-id]", root || document).forEach(function (node) { nodes.push(node); });
    nodes.forEach(function (node) {
      if ($(".like-btn", node)) paintLike(node);
      if ($(".save-btn", node)) paintSave(node);
    });
    $all(".btn-follow", root || document).forEach(paintFollow);
  }

  function toggleLike(root, force) {
    if (!root || !root.dataset.id) return false;
    var list = likedSet();
    var has = list.indexOf(root.dataset.id) !== -1;
    var next = typeof force === "boolean" ? force : !has;
    var updated = list.filter(function (id) { return id !== root.dataset.id; });
    if (next) updated.push(root.dataset.id);
    writeStore("social_likes", updated);
    paintLike(root);
    return next;
  }

  function toggleSave(root) {
    var list = savedItems();
    var index = -1;
    list.forEach(function (item, i) { if (item.id === root.dataset.id) index = i; });
    if (index >= 0) {
      list.splice(index, 1);
      toast("Removed from saved");
    } else {
      var media = $("img, video", root);
      list.unshift({
        id: root.dataset.id,
        src: root.dataset.src || (media ? (media.getAttribute("poster") || media.getAttribute("src")) : ""),
        user: root.dataset.user || "",
        caption: root.dataset.caption || ""
      });
      toast("Saved");
    }
    writeStore("social_saves", list);
    paintSave(root);
  }

  function toggleFollow(btn) {
    var user = btn.dataset.user;
    if (!user) return;
    if (isSuspended(user)) {
      toast("This account is paused");
      return;
    }
    var list = followList();
    var has = list.indexOf(user) !== -1;
    var updated = list.filter(function (name) { return name !== user; });
    if (!has) updated.push(user);
    writeStore("social_follows", updated);
    paint();
    toast(has ? "Unfollowed @" + user : "Following @" + user);
  }

  function burst(media) {
    var heart = document.createElement("i");
    heart.className = "bi bi-heart-fill burst-heart";
    media.appendChild(heart);
    setTimeout(function () { heart.remove(); }, 700);
  }

  function extraComments() { return readStore("social_comments", {}); }

  function commentsFor(id) {
    var removed = controlState().removedComments;
    var base = (COMMENTS[id] || []).slice();
    var extra = extraComments()[id] || [];
    return base.concat(extra).filter(function (item) {
      return removed.indexOf(id + "::" + item.user + "::" + item.text) === -1;
    });
  }

  function renderCommentList(id) {
    var list = $("#commentList");
    list.innerHTML = "";
    var items = commentsFor(id);
    if (!items.length) {
      var empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No comments yet. Start the conversation.";
      list.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "comment-item";
      var person = directoryUser(item.user);
      var img = document.createElement("img");
      img.className = "avatar-sm";
      img.alt = "";
      img.src = person ? person.avatar : "assets/images/avatar-alex.jpg";
      var body = document.createElement("div");
      var p = document.createElement("p");
      var strong = document.createElement("strong");
      strong.textContent = item.user + " ";
      p.appendChild(strong);
      p.appendChild(document.createTextNode(item.text));
      var time = document.createElement("time");
      time.textContent = item.time || "Just now";
      body.appendChild(p);
      body.appendChild(time);
      row.appendChild(img);
      row.appendChild(body);
      list.appendChild(row);
    });
  }

  function openComments(root) {
    if (!root) return;
    var modal = $("#commentModal");
    modal.dataset.postId = root.dataset.id || "";
    var media = $("#commentMedia");
    media.innerHTML = "";
    var source = $("img, video", root);
    if (root.dataset.type === "video") {
      var video = document.createElement("video");
      video.src = root.dataset.video || (source && source.tagName === "VIDEO" ? source.currentSrc || source.src : "");
      video.poster = source && source.tagName === "IMG" ? source.src : (source ? source.getAttribute("poster") || "" : "");
      video.controls = true;
      video.playsInline = true;
      media.appendChild(video);
    } else if (source) {
      var img = document.createElement("img");
      img.src = source.tagName === "VIDEO" ? (source.getAttribute("poster") || "") : source.src;
      img.alt = "";
      media.appendChild(img);
    }
    var person = directoryUser(root.dataset.user || "");
    $("#commentAvatar").src = root.dataset.avatar || (person ? person.avatar : "");
    $("#commentUser").textContent = root.dataset.user || "";
    var caption = root.dataset.caption || "";
    var captionNode = $(".caption-text", root);
    if (!caption && captionNode) caption = captionNode.textContent;
    $("#commentCaption").textContent = caption;
    renderCommentList(root.dataset.id);
    $("#commentInput").value = "";
    $("#commentSend").disabled = true;
    openOverlay(modal);
    $("#commentInput").focus();
  }

  function openShare(root) {
    var modal = $("#shareModal");
    var id = root && root.dataset.id ? root.dataset.id : "post";
    $("#shareLink").value = "https://social.demo/p/" + id;
    var list = $("#shareList");
    list.innerHTML = "";
    DIRECTORY.slice(1, 7).forEach(function (user) {
      var row = document.createElement("div");
      row.className = "person-row";
      var img = document.createElement("img");
      img.className = "avatar-sm";
      img.src = user.avatar;
      img.alt = "";
      var text = document.createElement("div");
      var strong = document.createElement("strong");
      strong.textContent = user.username;
      var sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = user.name;
      text.appendChild(strong);
      text.appendChild(sub);
      var button = document.createElement("button");
      button.type = "button";
      button.className = "text-button";
      button.textContent = "Send";
      button.addEventListener("click", function () {
        button.textContent = "Sent";
        button.disabled = true;
        toast("Sent to @" + user.username + " in this demo");
      });
      row.appendChild(img);
      row.appendChild(text);
      row.appendChild(button);
      list.appendChild(row);
    });
    openOverlay(modal);
  }

  function openPeople(title) {
    $("#peopleTitle").textContent = title;
    var list = $("#peopleList");
    list.innerHTML = "";
    var me = currentUser().username;
    DIRECTORY.filter(function (user) { return user.username !== me; }).forEach(function (user) {
      var row = document.createElement("div");
      row.className = "person-row";
      var link = document.createElement("a");
      link.href = "profile.html?u=" + encodeURIComponent(user.username);
      var img = document.createElement("img");
      img.className = "avatar-sm";
      img.src = user.avatar;
      img.alt = "";
      link.appendChild(img);
      var text = document.createElement("div");
      var strong = document.createElement("a");
      strong.href = link.href;
      strong.textContent = user.username;
      var sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = user.name;
      text.appendChild(strong);
      text.appendChild(sub);
      var button = document.createElement("button");
      button.type = "button";
      button.className = "text-button btn-follow";
      button.dataset.user = user.username;
      row.appendChild(link);
      row.appendChild(text);
      row.appendChild(button);
      list.appendChild(row);
    });
    paint($("#peopleModal"));
    openOverlay($("#peopleModal"));
  }

  function openAbout(key) {
    var copy = ABOUT[key] || ABOUT.about;
    $("#aboutTitle").textContent = key.charAt(0).toUpperCase() + key.slice(1);
    var body = $("#aboutBody");
    body.innerHTML = "";
    copy.forEach(function (paragraph) {
      var p = document.createElement("p");
      p.textContent = paragraph;
      body.appendChild(p);
    });
    openOverlay($("#aboutModal"));
  }

  function openSaved() {
    var list = savedItems();
    var grid = $("#savedGrid");
    var empty = $("#savedEmpty");
    grid.innerHTML = "";
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    list.forEach(function (item) {
      if (!item.src) return;
      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption || "Saved post";
      grid.appendChild(img);
    });
    openOverlay($("#savedModal"));
  }

  function closeSearch() {
    var drawer = $("#searchDrawer");
    var back = $("#drawerBack");
    if (drawer) drawer.hidden = true;
    if (back) back.hidden = true;
  }

  function renderSearch(query) {
    var q = query.trim().toLowerCase();
    var people = $("#searchPeople");
    var recentWrap = $("#recentWrap");
    var recentList = $("#recentList");
    people.innerHTML = "";
    var recent = readStore("social_recent", []);
    recentList.innerHTML = "";
    recentWrap.hidden = q.length > 0 || recent.length === 0;
    if (!q) {
      recent.forEach(function (term) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "result-row";
        button.innerHTML = '<span class="nav-icon"><i class="bi bi-clock"></i></span>';
        var label = document.createElement("strong");
        label.textContent = term;
        button.appendChild(label);
        button.addEventListener("click", function () {
          $("#searchInput").value = term;
          renderSearch(term);
        });
        recentList.appendChild(button);
      });
    }
    var matches = DIRECTORY.filter(function (user) {
      if (!q) return user.username !== currentUser().username;
      return user.username.indexOf(q) !== -1 || user.name.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 8);
    if (!matches.length) {
      var empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No accounts match that search.";
      people.appendChild(empty);
      return;
    }
    matches.forEach(function (user) {
      var link = document.createElement("a");
      link.className = "result-row";
      link.href = "profile.html?u=" + encodeURIComponent(user.username);
      link.addEventListener("click", function () {
        if (q) {
          var saved = readStore("social_recent", []).filter(function (term) { return term !== q; });
          saved.unshift(q);
          writeStore("social_recent", saved.slice(0, 5));
        }
      });
      var img = document.createElement("img");
      img.className = "avatar";
      img.src = user.avatar;
      img.alt = "";
      var text = document.createElement("span");
      var strong = document.createElement("strong");
      strong.textContent = user.username;
      var sub = document.createElement("span");
      sub.textContent = user.name;
      text.appendChild(strong);
      text.appendChild(sub);
      link.appendChild(img);
      link.appendChild(text);
      people.appendChild(link);
    });
  }

  function openSearch() {
    var drawer = $("#searchDrawer");
    var back = $("#drawerBack");
    if (!drawer) return;
    drawer.hidden = false;
    back.hidden = false;
    renderSearch($("#searchInput").value || "");
    $("#searchInput").focus();
  }

  function resetCreate() {
    createStep = 1;
    createFile = null;
    if (createUrl) URL.revokeObjectURL(createUrl);
    createUrl = "";
    var input = $("#createFile");
    if (input) input.value = "";
    ["createCaption", "createTags", "createLocation"].forEach(function (id) {
      var field = document.getElementById(id);
      if (field) field.value = "";
    });
    var tags = $("#tagPreview");
    if (tags) tags.innerHTML = "";
    var count = $("#charCount");
    if (count) count.textContent = "0/2,200";
    paintCreateStep();
  }

  function paintCreateStep() {
    var next = $("#createNext");
    var back = $("#createBack");
    $("#createStageDrop").hidden = createStep !== 1;
    $("#createStagePreview").hidden = createStep !== 2;
    $("#createStageDetails").hidden = createStep !== 3;
    back.hidden = createStep === 1;
    next.hidden = false;
    next.disabled = false;
    if (createStep === 1) {
      next.innerHTML = '<i class="bi bi-x-lg"></i>';
      next.setAttribute("aria-label", "Close");
      $("#createTitle").textContent = "Create new post";
    } else if (createStep === 2) {
      next.textContent = "Next";
      next.setAttribute("aria-label", "Next");
      $("#createTitle").textContent = "Preview";
    } else {
      next.textContent = "Share";
      next.setAttribute("aria-label", "Share post");
      $("#createTitle").textContent = "Share post";
    }
  }

  function fillPreview(target) {
    target.innerHTML = "";
    if (!createFile) return;
    if (createFile.type.indexOf("video") === 0) {
      var video = document.createElement("video");
      video.src = createUrl;
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      target.appendChild(video);
    } else {
      var img = document.createElement("img");
      img.src = createUrl;
      img.alt = "Selected media preview";
      target.appendChild(img);
    }
  }

  function useCreateFile(file) {
    if (!file) return;
    if (file.type.indexOf("image") !== 0 && file.type.indexOf("video") !== 0) {
      toast("Choose an image or a video");
      return;
    }
    createFile = file;
    if (createUrl) URL.revokeObjectURL(createUrl);
    createUrl = URL.createObjectURL(file);
    fillPreview($("#createPreview"));
    fillPreview($("#createPreviewSide"));
    createStep = 2;
    paintCreateStep();
  }

  function publishPost() {
    if (!createFile) return;
    var me = currentUser();
    var caption = $("#createCaption").value.trim();
    var tags = $("#createTags").value.trim();
    var location = $("#createLocation").value.trim();
    var tagText = tags.split(/[\s,]+/).filter(Boolean).map(function (tag) {
      return tag.charAt(0) === "#" ? tag : "#" + tag;
    }).join(" ");
    var post = {
      id: "local-" + Date.now(),
      user: me.username,
      name: me.name,
      avatar: me.avatar,
      location: location,
      caption: [caption, tagText].filter(Boolean).join(" "),
      type: createFile.type.indexOf("video") === 0 ? "video" : "image",
      src: createUrl,
      time: "Just now"
    };
    function finish(saved) {
      if (window.SocialFeed) window.SocialFeed.prepend(post);
      closeOverlay($("#createModal"));
      resetCreate();
      if (post.type === "video") {
        toast("Shared. Video posts in this demo stay until you refresh.");
      } else if (saved) {
        toast("Shared to your feed");
      } else {
        toast("Shared on this page. This image is too large to keep after refresh.");
      }
    }
    if (post.type === "image") {
      var reader = new FileReader();
      reader.onload = function () {
        post.src = String(reader.result || "");
        var posts = readStore("social_posts", []);
        var saved = writeStore("social_posts", [post].concat(posts).slice(0, 8));
        finish(saved);
      };
      reader.onerror = function () { finish(false); };
      reader.readAsDataURL(createFile);
    } else {
      finish(false);
    }
  }

  function positionMenu(menu, button) {
    var rect = button.getBoundingClientRect();
    menu.hidden = false;
    var width = menu.offsetWidth;
    var left = Math.min(rect.left, window.innerWidth - width - 12);
    var top = rect.bottom + 6;
    if (top + menu.offsetHeight > window.innerHeight) top = rect.top - menu.offsetHeight - 6;
    menu.style.left = Math.max(8, left) + "px";
    menu.style.top = Math.max(8, top) + "px";
  }

  function openContext(button) {
    var root = button.closest("[data-id]");
    var menu = $("#contextMenu");
    menu.dataset.id = root ? root.dataset.id : "";
    positionMenu(menu, button);
  }

  function bindMedia(scope) {
    $all("video", scope || document).forEach(function (video) {
      if (video.dataset.bound) return;
      video.dataset.bound = "1";
      var frame = video.parentElement;
      video.addEventListener("loadeddata", function () { video.classList.add("is-loaded"); });
      video.addEventListener("play", function () {
        var toggle = frame && $(".play-toggle", frame);
        if (toggle) toggle.hidden = true;
      });
      video.addEventListener("pause", function () {
        var toggle = frame && $(".play-toggle", frame);
        if (toggle) toggle.hidden = false;
      });
    });
  }

  function inject() {
    var root = document.createElement("div");
    root.innerHTML = [
      '<div id="drawerBack" class="drawer-back" hidden></div>',
      '<aside id="searchDrawer" class="search-drawer" hidden aria-label="Search">',
      '<div style="display:flex;align-items:center;gap:8px">',
      '<button type="button" class="icon-button" id="closeSearch" aria-label="Close search"><i class="bi bi-arrow-left"></i></button>',
      '<h2>Search</h2></div>',
      '<div class="drawer-search"><i class="bi bi-search"></i><input id="searchInput" type="search" placeholder="Search" aria-label="Search accounts"></div>',
      '<div class="search-block" id="recentWrap" hidden><h3>Recent <button type="button" class="text-button" id="clearRecent">Clear all</button></h3><div id="recentList"></div></div>',
      '<div class="search-block"><h3>Accounts</h3><div id="searchPeople"></div></div>',
      '</aside>',
      '<div class="overlay" id="createModal" hidden><div class="dialog compose" role="dialog" aria-modal="true" aria-labelledby="createTitle">',
      '<header class="dialog-head"><button type="button" class="icon-button" id="createBack" hidden aria-label="Back"><i class="bi bi-arrow-left"></i></button><h2 id="createTitle">Create new post</h2><button type="button" class="head-action" id="createNext" aria-label="Close"><i class="bi bi-x-lg"></i></button></header>',
      '<div class="dialog-body">',
      '<div id="createStageDrop" class="dropzone create-stage"><i class="bi bi-images"></i><p>Drag a photo or video here</p><button type="button" class="button button-primary" id="createPick">Select from computer</button><input id="createFile" type="file" accept="image/*,video/*" hidden></div>',
      '<div id="createStagePreview" class="create-stage" hidden><div id="createPreview"></div></div>',
      '<div id="createStageDetails" class="split create-stage" hidden><div class="split-media" id="createPreviewSide"></div><form class="compose-form" id="createForm">',
      '<div class="compose-user"><img class="avatar-sm" data-me="avatar" src="assets/images/avatar-alex.jpg" alt=""><strong data-me="username">alexmorgan</strong></div>',
      '<textarea id="createCaption" maxlength="2200" placeholder="Write a caption..." aria-label="Caption"></textarea>',
      '<div class="char-count" id="charCount">0/2,200</div>',
      '<label class="field-icon"><i class="bi bi-hash"></i><input id="createTags" type="text" placeholder="Add hashtags" aria-label="Hashtags"></label>',
      '<div class="tag-preview" id="tagPreview"></div>',
      '<label class="field-icon"><i class="bi bi-geo-alt"></i><input id="createLocation" type="text" placeholder="Add location" aria-label="Location"></label>',
      '</form></div></div></div></div>',
      '<div class="overlay" id="commentModal" hidden><div class="dialog wide" role="dialog" aria-modal="true" aria-labelledby="commentUser">',
      '<div class="split"><div class="split-media" id="commentMedia"></div><div class="split-side">',
      '<div class="side-head-bar"><div class="compose-user"><img class="avatar-sm" id="commentAvatar" alt=""><strong id="commentUser"></strong></div><button type="button" class="icon-button js-close" aria-label="Close"><i class="bi bi-x-lg"></i></button></div>',
      '<div class="comment-list" id="commentList"></div>',
      '<p id="commentCaption" class="muted" style="padding:0 16px 8px"></p>',
      '<form class="comment-form" id="commentForm"><input id="commentInput" maxlength="500" placeholder="Add a comment..." aria-label="Add a comment"><button id="commentSend" class="send" type="submit" disabled>Post</button></form>',
      '</div></div></div></div>',
      '<div class="overlay" id="shareModal" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="shareTitle">',
      '<header class="dialog-head"><span></span><h2 id="shareTitle">Share</h2><button type="button" class="icon-button js-close" aria-label="Close"><i class="bi bi-x-lg"></i></button></header>',
      '<div class="copy-row"><input id="shareLink" readonly aria-label="Post link"><button type="button" class="button button-primary" id="copyLink">Copy</button></div>',
      '<div class="plain-list" id="shareList"></div></div></div>',
      '<div class="overlay" id="peopleModal" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="peopleTitle">',
      '<header class="dialog-head"><span></span><h2 id="peopleTitle">Followers</h2><button type="button" class="icon-button js-close" aria-label="Close"><i class="bi bi-x-lg"></i></button></header>',
      '<div class="plain-list" id="peopleList"></div></div></div>',
      '<div class="overlay" id="savedModal" hidden><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="savedTitle">',
      '<header class="dialog-head"><span></span><h2 id="savedTitle">Saved</h2><button type="button" class="icon-button js-close" aria-label="Close"><i class="bi bi-x-lg"></i></button></header>',
      '<div class="dialog-body"><p id="savedEmpty" class="empty-state">Posts you save will show up here.</p><div id="savedGrid" class="saved-grid"></div></div></div></div>',
      '<div class="overlay" id="aboutModal" hidden><div class="dialog storyless" role="dialog" aria-modal="true" aria-labelledby="aboutTitle">',
      '<header class="dialog-head"><span></span><h2 id="aboutTitle">About</h2><button type="button" class="icon-button js-close" aria-label="Close"><i class="bi bi-x-lg"></i></button></header>',
      '<div class="about-copy" id="aboutBody"></div></div></div>',
      '<div id="contextMenu" class="context-menu" hidden>',
      '<button type="button" data-action="copy">Copy link</button>',
      '<button type="button" data-action="share">Share</button>',
      '<button type="button" data-action="unfollow">Unfollow</button>',
      '<button type="button" data-action="cancel">Cancel</button></div>'
    ].join("");
    document.body.appendChild(root);
  }

  function initNav() {
    var page = document.body.dataset.page || "";
    $all("[data-nav]").forEach(function (el) {
      var on = el.dataset.nav === page;
      el.classList.toggle("is-active", on);
      if (on && el.tagName === "A") el.setAttribute("aria-current", "page");
    });
    var pref = readStore("social_nav", null);
    if (typeof pref === "string") {
      if (window.innerWidth >= 1160 && pref === "collapsed") document.body.classList.add("sidebar-collapsed");
      if (window.innerWidth < 1160 && pref === "open") document.body.classList.add("sidebar-open");
    }
    var collapse = $("#collapseNav");
    if (collapse) {
      collapse.addEventListener("click", function () {
        if (window.innerWidth >= 1160) {
          document.body.classList.toggle("sidebar-collapsed");
          writeStore("social_nav", document.body.classList.contains("sidebar-collapsed") ? "collapsed" : "open");
        } else {
          document.body.classList.toggle("sidebar-open");
          writeStore("social_nav", document.body.classList.contains("sidebar-open") ? "open" : "collapsed");
        }
      });
    }
    var more = $("#moreButton");
    var menu = $("#moreMenu");
    if (more && menu) {
      more.addEventListener("click", function (event) {
        event.stopPropagation();
        menu.hidden = !menu.hidden;
        more.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
      });
    }
  }

  function initCreate() {
    var drop = $("#createStageDrop");
    var input = $("#createFile");
    $("#createPick").addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () { useCreateFile(input.files && input.files[0]); });
    ["dragenter", "dragover"].forEach(function (name) {
      drop.addEventListener(name, function (event) {
        event.preventDefault();
        drop.classList.add("is-over");
      });
    });
    ["dragleave", "drop"].forEach(function (name) {
      drop.addEventListener(name, function (event) {
        event.preventDefault();
        drop.classList.remove("is-over");
      });
    });
    drop.addEventListener("drop", function (event) {
      useCreateFile(event.dataTransfer.files && event.dataTransfer.files[0]);
    });
    $("#createBack").addEventListener("click", function () {
      createStep = Math.max(1, createStep - 1);
      paintCreateStep();
    });
    $("#createNext").addEventListener("click", function () {
      if (createStep === 1) {
        closeOverlay($("#createModal"));
        resetCreate();
      } else if (createStep === 2) {
        createStep = 3;
        fillPreview($("#createPreviewSide"));
        paintCreateStep();
      } else {
        publishPost();
      }
    });
    $("#createCaption").addEventListener("input", function () {
      $("#charCount").textContent = $("#createCaption").value.length.toLocaleString("en-US") + "/2,200";
    });
    $("#createTags").addEventListener("input", function () {
      var box = $("#tagPreview");
      box.innerHTML = "";
      $("#createTags").value.split(/[\s,]+/).filter(Boolean).forEach(function (tag) {
        var chip = document.createElement("span");
        chip.textContent = tag.charAt(0) === "#" ? tag : "#" + tag;
        box.appendChild(chip);
      });
    });
    $("#createForm").addEventListener("submit", function (event) {
      event.preventDefault();
      publishPost();
    });
  }

  function initComments() {
    var input = $("#commentInput");
    var send = $("#commentSend");
    input.addEventListener("input", function () { send.disabled = input.value.trim().length === 0; });
    $("#commentForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var text = input.value.trim();
      var id = $("#commentModal").dataset.postId;
      if (!text || !id) return;
      var all = extraComments();
      all[id] = all[id] || [];
      all[id].push({ user: currentUser().username, text: text, time: "Just now" });
      writeStore("social_comments", all);
      input.value = "";
      send.disabled = true;
      renderCommentList(id);
      var root = document.querySelector('[data-id="' + id + '"]');
      if (root) {
        var count = $(".js-comment-count", root);
        if (count) count.textContent = String(commentsFor(id).length);
        var preview = $(".comment-preview", root);
        if (preview) {
          preview.innerHTML = "";
          var link = document.createElement("a");
          link.href = "profile.html";
          var strong = document.createElement("strong");
          strong.textContent = currentUser().username;
          link.appendChild(strong);
          preview.appendChild(link);
          preview.appendChild(document.createTextNode(" " + text));
        }
      }
    });
  }

  function renderHighlights(person) {
    var row = $("#highlights");
    if (!row) return;
    row.innerHTML = "";
    if (person.suspended) {
      row.hidden = true;
      return;
    }
    var covers = [
      ["Lisbon", "assets/images/post-15.jpg", "Late light on the water."],
      ["Coast", "assets/images/post-01.jpg", "The water went glass-flat."],
      ["Table", "assets/images/post-09.jpg", "Set before anyone arrives."],
      ["Studio", "assets/images/post-05.jpg", "Wool, bone buttons, one pocket moved."],
      ["Night", "assets/images/post-11.jpg", "Windows down until the city started again."]
    ];
    var shift = person.username.length % covers.length;
    covers.forEach(function (item, index) {
      var cover = covers[(index + shift) % covers.length];
      var button = document.createElement("button");
      button.type = "button";
      button.className = "highlight js-preview";
      button.dataset.id = "hl-" + person.username + "-" + index;
      button.dataset.user = person.username;
      button.dataset.avatar = person.avatar;
      button.dataset.caption = cover[2];
      var ring = document.createElement("span");
      ring.className = "highlight-ring";
      var img = document.createElement("img");
      img.src = cover[1];
      img.alt = "";
      markLoaded(img);
      var name = document.createElement("strong");
      name.textContent = cover[0];
      ring.appendChild(img);
      button.appendChild(ring);
      button.appendChild(name);
      row.appendChild(button);
    });
  }

  function initProfile() {
    if (document.body.dataset.page !== "profile") return;
    var params = new URLSearchParams(window.location.search);
    var me = currentUser();
    var username = params.get("u") || me.username;
    var person = Object.assign({}, directoryUser(username) || {
      username: username,
      name: username,
      avatar: "assets/images/avatar-alex.jpg",
      bio: "This profile is a frontend preview.",
      website: "",
      followers: "120",
      following: "80",
      posts: "12"
    });
    var isOwn = username === me.username;
    if (isOwn) {
      person.name = me.name;
      person.username = me.username;
      person.avatar = me.avatar;
      person.bio = me.bio || person.bio;
      person.website = me.website || person.website;
    }
    $("#profileAvatar").src = person.avatar;
    $("#profileAvatar").alt = person.name;
    $("#profileUsername").textContent = person.username;
    $("#profileName").textContent = person.name;
    $("#profileBio").textContent = person.bio || "";
    var site = $("#profileSite");
    if (person.website) {
      site.hidden = false;
      site.textContent = person.website;
      site.dataset.url = person.website;
      site.href = "#";
    } else {
      site.hidden = true;
    }
    $("#statPosts").textContent = person.posts || "0";
    $("#statFollowers").textContent = person.followers || "0";
    $("#statFollowing").textContent = person.following || "0";
    var postsGrid = document.querySelector('.tab-panel[data-tab="posts"] .profile-grid');
    if (isOwn && postsGrid) {
      readStore("social_posts", []).forEach(function (item) {
        if (!item || !item.src) return;
        var tile = document.createElement("a");
        tile.className = "js-preview";
        tile.href = "#";
        tile.dataset.id = item.id;
        tile.dataset.user = person.username;
        tile.dataset.avatar = person.avatar;
        tile.dataset.caption = item.caption || "";
        var photo = document.createElement("img");
        photo.src = item.src;
        photo.alt = "Your post";
        markLoaded(photo);
        var cover = document.createElement("span");
        cover.className = "tile-overlay";
        cover.innerHTML = '<i class="bi bi-heart-fill"></i> 0';
        tile.appendChild(photo);
        tile.appendChild(cover);
        postsGrid.insertBefore(tile, postsGrid.firstChild);
      });
      var baseCount = parseInt(String(person.posts || "0").replace(/[^\d]/g, ""), 10) || 0;
      $("#statPosts").textContent = String(baseCount + readStore("social_posts", []).length);
    }
    renderHighlights(person);
    $all(".profile-grid .js-preview").forEach(function (item) {
      item.dataset.user = person.username;
      item.dataset.avatar = person.avatar;
    });
    $("#ownActions").hidden = !isOwn;
    $("#otherActions").hidden = isOwn;
    var paused = $("#profilePaused");
    if (!paused) {
      paused = document.createElement("p");
      paused.id = "profilePaused";
      paused.className = "profile-paused";
      paused.textContent = "This account is paused by the studio.";
      $("#profileBio").parentNode.appendChild(paused);
    }
    var suspended = !!person.suspended;
    paused.hidden = !suspended;
    if (suspended) {
      $all(".profile-tabs, .tab-panel").forEach(function (el) { el.hidden = true; });
    }
    var badge = $(".verified", $("#profileUsername"));
    if (person.verified && !badge) {
      var icon = document.createElement("i");
      icon.className = "bi bi-patch-check-fill verified";
      icon.setAttribute("aria-label", "Notable");
      $("#profileUsername").appendChild(document.createTextNode(" "));
      $("#profileUsername").appendChild(icon);
    }
    if (!person.verified && badge) badge.remove();
    var follow = $("#profileFollow");
    if (follow) {
      follow.dataset.user = person.username;
      follow.classList.add("button");
      if (suspended) follow.disabled = true;
    }
    var message = $("#profileMessage");
    if (message) message.href = "messages.html?with=" + encodeURIComponent(person.username);
    if (!isOwn) {
      $all(".profile-grid").forEach(function (grid) {
        var images = $all("img", grid);
        var sources = images.map(function (img) { return img.getAttribute("src"); });
        var shift = username.length % Math.max(sources.length, 1);
        images.forEach(function (img, index) {
          img.src = sources[(index + shift) % sources.length];
        });
      });
    }
    $all(".profile-tabs button").forEach(function (button) {
      button.addEventListener("click", function () {
        $all(".profile-tabs button").forEach(function (item) { item.classList.remove("is-active"); item.setAttribute("aria-selected", "false"); });
        button.classList.add("is-active");
        button.setAttribute("aria-selected", "true");
        var tab = button.dataset.tab;
        $all(".tab-panel").forEach(function (panel) { panel.hidden = panel.dataset.tab !== tab; });
      });
    });
    var followers = $("#openFollowers");
    var following = $("#openFollowing");
    if (followers) followers.addEventListener("click", function () { openPeople("Followers"); });
    if (following) following.addEventListener("click", function () { openPeople("Following"); });
    var archiveButton = $("#viewArchive");
    var archiveBar = $("#archiveBar");
    var archivePanel = document.querySelector('.tab-panel[data-tab="archive"]');
    function showArchive(open) {
      if (!archiveBar || !archivePanel || suspended) return;
      archiveBar.hidden = !open;
      archivePanel.hidden = !open;
      $all(".profile-tabs").forEach(function (tabs) { tabs.hidden = open; });
      $all(".tab-panel").forEach(function (panel) {
        if (panel === archivePanel) return;
        panel.hidden = open || panel.dataset.tab !== "posts";
      });
      if (!open) {
        $all(".profile-tabs button").forEach(function (item) {
          var on = item.dataset.tab === "posts";
          item.classList.toggle("is-active", on);
          item.setAttribute("aria-selected", on ? "true" : "false");
        });
      }
    }
    if (archiveButton) {
      archiveButton.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        showArchive(true);
      });
    }
    var closeArchive = $("#closeArchive");
    if (closeArchive) closeArchive.addEventListener("click", function () { showArchive(false); });
    if (site) {
      site.addEventListener("click", function (event) {
        event.preventDefault();
        toast("Demo link · " + (site.dataset.url || ""));
      });
    }
  }

  function showSettings(id) {
    $all(".settings-nav button").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.panel === id);
    });
    $all(".settings-panel").forEach(function (panel) {
      panel.hidden = panel.dataset.panel !== id;
    });
    var jump = $("#settingsJump");
    if (jump) jump.value = id;
  }

  function initSettings() {
    if (document.body.dataset.page !== "settings") return;
    var prefs = readStore("social_prefs", { private: false, activity: true, likes: true, comments: true, follows: true, messages: true });
    $all(".switch").forEach(function (control) {
      var key = control.dataset.pref;
      if (Object.prototype.hasOwnProperty.call(prefs, key)) {
        control.setAttribute("aria-checked", prefs[key] ? "true" : "false");
      }
      control.addEventListener("click", function () {
        var on = control.getAttribute("aria-checked") !== "true";
        control.setAttribute("aria-checked", on ? "true" : "false");
        prefs[key] = on;
        writeStore("social_prefs", prefs);
      });
    });
    $all("[data-panel].settings-nav button, .settings-nav button").forEach(function (button) {
      if (!button.dataset.panel) return;
      button.addEventListener("click", function () {
        showSettings(button.dataset.panel);
        history.replaceState(null, "", "#" + button.dataset.panel);
      });
    });
    var initial = (window.location.hash || "#edit").slice(1);
    if (!$('.settings-panel[data-panel="' + initial + '"]')) initial = "edit";
    showSettings(initial);
    var jump = $("#settingsJump");
    if (jump) {
      jump.value = initial;
      jump.addEventListener("change", function () {
        showSettings(jump.value);
        history.replaceState(null, "", "#" + jump.value);
      });
    }
    var me = currentUser();
    $("#editAvatar").src = me.avatar;
    $("#editName").value = me.name || "";
    $("#editUser").value = me.username || "";
    $("#editSite").value = me.website || "";
    $("#editBio").value = me.bio || "";
    $("#editEmail").value = me.email || "";
    $("#photoInput").addEventListener("change", function () {
      var file = $("#photoInput").files && $("#photoInput").files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () { $("#editAvatar").src = String(reader.result || ""); };
      reader.readAsDataURL(file);
    });
    $("#changePhoto").addEventListener("click", function () { $("#photoInput").click(); });
    $("#profileForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var username = $("#editUser").value.trim().replace(/\s+/g, "").toLowerCase();
      if (!username || username.length < 3) {
        $("#userError").hidden = false;
        $("#userError").textContent = "Use at least 3 characters, without spaces.";
        return;
      }
      $("#userError").hidden = true;
      var profile = {
        username: username,
        name: $("#editName").value.trim() || username,
        website: $("#editSite").value.trim(),
        bio: $("#editBio").value.trim(),
        email: $("#editEmail").value.trim(),
        avatar: $("#editAvatar").src
      };
      var saved = writeStore("social_profile", profile);
      var session = readStore("social_session", null);
      if (session) {
        session.username = profile.username;
        session.name = profile.name;
        writeStore("social_session", session);
      }
      applyMe();
      toast(saved ? "Profile saved in this browser" : "This photo is too large to store in the demo");
    });
    $("#passwordForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var current = $("#currentPassword").value;
      var next = $("#newPassword").value;
      var confirm = $("#confirmPassword").value;
      var error = $("#passwordError");
      if (current.length < 6 || next.length < 8) {
        error.hidden = false;
        error.textContent = "Use your current password and a new one with at least 8 characters.";
        return;
      }
      if (next !== confirm) {
        error.hidden = false;
        error.textContent = "The new passwords do not match.";
        return;
      }
      error.hidden = true;
      event.target.reset();
      toast("Password updated for this demo. It is not sent anywhere.");
    });
    var blocked = readStore("social_blocked", null);
    if (!blocked) {
      blocked = [
        { username: "spam.account", name: "Spam Account", avatar: "assets/images/avatar-sam.jpg" },
        { username: "noise.daily", name: "Noise Daily", avatar: "assets/images/avatar-leo.jpg" }
      ];
      writeStore("social_blocked", blocked);
    }
    renderBlocked(blocked);
    var lang = $("#langPref");
    if (lang) {
      lang.value = prefs.language || "en";
      lang.addEventListener("change", function () {
        prefs.language = lang.value;
        writeStore("social_prefs", prefs);
        toast("Saved. The interface stays in English in this demo.");
      });
    }
  }

  function renderBlocked(list) {
    var box = $("#blockedList");
    if (!box) return;
    box.innerHTML = "";
    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "You have not blocked anyone.";
      box.appendChild(empty);
      return;
    }
    list.forEach(function (person) {
      var row = document.createElement("div");
      row.className = "blocked-row";
      var img = document.createElement("img");
      img.className = "avatar-sm";
      img.src = person.avatar;
      img.alt = "";
      var text = document.createElement("div");
      text.className = "grow";
      var strong = document.createElement("strong");
      strong.textContent = person.username;
      var sub = document.createElement("div");
      sub.className = "muted";
      sub.textContent = person.name;
      text.appendChild(strong);
      text.appendChild(sub);
      var button = document.createElement("button");
      button.type = "button";
      button.className = "button button-muted";
      button.textContent = "Unblock";
      button.addEventListener("click", function () {
        var next = readStore("social_blocked", []).filter(function (item) { return item.username !== person.username; });
        writeStore("social_blocked", next);
        renderBlocked(next);
        toast("Unblocked @" + person.username);
      });
      row.appendChild(img);
      row.appendChild(text);
      row.appendChild(button);
      box.appendChild(row);
    });
  }

  function initNotes() {
    if (document.body.dataset.page !== "notifications") return;
    var read = readStore("social_read_notes", []);
    $all(".notif").forEach(function (item) {
      if (read.indexOf(item.dataset.note) !== -1) item.classList.remove("is-unread");
    });
    var handled = readStore("social_requests", {});
    Object.keys(handled).forEach(function (id) {
      var card = document.querySelector('.request-card[data-note="' + id + '"]');
      if (!card) return;
      if (handled[id] === "declined") card.remove();
      if (handled[id] === "accepted") {
        var actions = $(".request-actions", card);
        if (actions) actions.innerHTML = '<span class="muted">Accepted</span>';
      }
    });
    $all("[data-note-filter]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        $all("[data-note-filter]").forEach(function (item) { item.classList.remove("is-active"); });
        chip.classList.add("is-active");
        var kind = chip.dataset.noteFilter;
        $all(".notif, .request-card").forEach(function (item) {
          item.hidden = kind !== "all" && item.dataset.kind !== kind;
        });
        $all(".notif-group").forEach(function (group) {
          var visible = $all(".notif, .request-card", group).some(function (item) { return !item.hidden; });
          group.hidden = !visible;
        });
      });
    });
  }

  function initReels() {
    if (document.body.dataset.page !== "reels") return;
    var stage = $("#reelsStage");
    if (!stage) return;
    var videos = $all(".reel video");
    if ("IntersectionObserver" in window) {
      var watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var video = $("video", entry.target);
          if (!video) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
            videos.forEach(function (other) { if (other !== video) other.pause(); });
            var play = video.play();
            if (play && play.catch) play.catch(function () {});
          } else {
            video.pause();
          }
        });
      }, { root: stage, threshold: [0.7] });
      $all(".reel").forEach(function (reel) { watcher.observe(reel); });
    }
    var next = $("#reelNext");
    var prev = $("#reelPrev");
    if (next) next.addEventListener("click", function () { stage.scrollBy({ top: stage.clientHeight, behavior: "smooth" }); });
    if (prev) prev.addEventListener("click", function () { stage.scrollBy({ top: -stage.clientHeight, behavior: "smooth" }); });
    document.addEventListener("keydown", function (event) {
      if (document.body.dataset.page !== "reels") return;
      if (event.target && /input|textarea/i.test(event.target.tagName)) return;
      if (event.key === "ArrowDown") { event.preventDefault(); stage.scrollBy({ top: stage.clientHeight, behavior: "smooth" }); }
      if (event.key === "ArrowUp") { event.preventDefault(); stage.scrollBy({ top: -stage.clientHeight, behavior: "smooth" }); }
    });
  }

  function showError(id, message) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = !message;
    el.textContent = message || "";
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function initAuth() {
    var page = document.body.dataset.page;
    $all(".js-reveal").forEach(function (button) {
      button.addEventListener("click", function () {
        var input = document.getElementById(button.dataset.target);
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        button.innerHTML = show ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
      });
    });
    if (page === "login") {
      var remembered = readStore("social_remember", "");
      if (remembered && $("#loginUser")) $("#loginUser").value = remembered;
      $("#loginForm").addEventListener("submit", function (event) {
        event.preventDefault();
        var identity = $("#loginUser").value.trim();
        var password = $("#loginPassword").value;
        var ok = true;
        if (!identity) { showError("loginUserError", "Enter your email or username."); ok = false; }
        else showError("loginUserError", "");
        if (password.length < 6) { showError("loginPasswordError", "Use at least 6 characters. This demo does not check a real password."); ok = false; }
        else showError("loginPasswordError", "");
        if (!ok) return;
        var username = identity.indexOf("@") !== -1 ? identity.split("@")[0].toLowerCase() : identity.replace(/\s+/g, "").toLowerCase();
        if (isSuspended(username)) {
          showError("loginUserError", "This account is paused. The studio can restore it.");
          return;
        }
        var known = directoryUser(username) || directoryUser(readStore("social_profile", {}).username);
        var profile = readStore("social_profile", {});
        if (profile.username === username) known = Object.assign({}, known || {}, profile);
        writeStore("social_session", { username: username, name: (known && known.name) || username });
        if ($("#rememberMe").checked) writeStore("social_remember", identity);
        else localStorage.removeItem("social_remember");
        window.location.href = "index.html";
      });
    }
    if (page === "register") {
      $("#registerForm").addEventListener("submit", function (event) {
        event.preventDefault();
        var name = $("#regName").value.trim();
        var username = $("#regUser").value.trim().replace(/\s+/g, "").toLowerCase();
        var email = $("#regEmail").value.trim();
        var password = $("#regPassword").value;
        var confirm = $("#regConfirm").value;
        var ok = true;
        if (name.length < 2) { showError("regNameError", "Enter your name."); ok = false; } else showError("regNameError", "");
        if (username.length < 3) { showError("regUserError", "Usernames need at least 3 characters."); ok = false; } else showError("regUserError", "");
        if (!validEmail(email)) { showError("regEmailError", "Enter a valid email address."); ok = false; } else showError("regEmailError", "");
        if (password.length < 8) { showError("regPasswordError", "Use at least 8 characters."); ok = false; } else showError("regPasswordError", "");
        if (password !== confirm) { showError("regConfirmError", "Passwords do not match."); ok = false; } else showError("regConfirmError", "");
        if (!ok) return;
        if (!controlState().signups) {
          showError("regNameError", "New accounts are closed right now.");
          return;
        }
        writeStore("social_profile", {
          name: name,
          username: username,
          email: email,
          bio: "New on SOCIAL.",
          website: "",
          avatar: "assets/images/avatar-alex.jpg"
        });
        writeStore("social_session", { username: username, name: name });
        window.location.href = "index.html";
      });
    }
    if (page === "forgot") {
      $("#forgotForm").addEventListener("submit", function (event) {
        event.preventDefault();
        var email = $("#forgotEmail").value.trim();
        if (!validEmail(email)) {
          showError("forgotError", "Enter the email on your account.");
          return;
        }
        showError("forgotError", "");
        $("#forgotForm").hidden = true;
        $("#forgotSuccess").hidden = false;
        $("#forgotAddress").textContent = email;
      });
    }
  }

  function onClick(event) {
    var closer = event.target.closest(".js-close");
    if (closer) {
      closeOverlay(closer.closest(".overlay"));
    }
    if (event.target.classList && event.target.classList.contains("overlay")) {
      closeOverlay(event.target);
    }
    var create = event.target.closest(".js-open-create");
    if (create) {
      resetCreate();
      applyMe();
      openOverlay($("#createModal"));
    }
    var search = event.target.closest(".js-open-search");
    if (search) openSearch();
    var like = event.target.closest(".like-btn");
    if (like) toggleLike(like.closest("[data-id]"));
    var save = event.target.closest(".save-btn");
    if (save) toggleSave(save.closest("[data-id]"));
    var follow = event.target.closest(".btn-follow");
    if (follow) toggleFollow(follow);
    var comment = event.target.closest(".js-comment");
    if (comment) openComments(comment.closest("[data-id]"));
    var share = event.target.closest(".js-share");
    if (share) openShare(share.closest("[data-id]"));
    var more = event.target.closest(".js-more");
    if (more) {
      event.stopPropagation();
      openContext(more);
    }
    var preview = event.target.closest(".js-preview");
    if (preview) {
      event.preventDefault();
      openComments(preview);
    }
    var about = event.target.closest("[data-about]");
    if (about) openAbout(about.dataset.about);
    var saved = event.target.closest("#openSaved");
    if (saved) openSaved();
    var logout = event.target.closest(".js-logout");
    if (logout) {
      event.preventDefault();
      localStorage.removeItem("social_session");
      toast("Logged out of this demo");
      setTimeout(function () { window.location.href = "login.html"; }, 450);
    }
    var play = event.target.closest(".play-toggle");
    if (play) {
      var media = play.parentElement && $("video", play.parentElement);
      if (media) {
        if (media.paused) {
          var pending = media.play();
          if (pending && pending.catch) pending.catch(function () {});
        } else media.pause();
      }
    }
    var sound = event.target.closest(".sound-toggle");
    if (sound) {
      var frame = sound.closest(".post-media, .reel-frame");
      var video = frame && $("video", frame);
      if (video) {
        video.muted = !video.muted;
        var icon = $("i", sound);
        if (icon) icon.className = video.muted ? "bi bi-volume-mute-fill" : "bi bi-volume-up-fill";
        sound.setAttribute("aria-label", video.muted ? "Unmute" : "Mute");
      }
    }
    var note = event.target.closest(".notif");
    if (note && note.dataset.note) {
      note.classList.remove("is-unread");
      var read = readStore("social_read_notes", []);
      if (read.indexOf(note.dataset.note) === -1) {
        read.push(note.dataset.note);
        writeStore("social_read_notes", read);
      }
    }
    var accept = event.target.closest(".js-accept");
    if (accept) {
      var card = accept.closest(".request-card");
      var requests = readStore("social_requests", {});
      requests[card.dataset.note] = "accepted";
      writeStore("social_requests", requests);
      var actions = $(".request-actions", card);
      if (actions) {
        actions.innerHTML = "";
        var label = document.createElement("span");
        label.className = "muted";
        label.textContent = "Accepted";
        actions.appendChild(label);
      }
    }
    var decline = event.target.closest(".js-decline");
    if (decline) {
      var requestCard = decline.closest(".request-card");
      var state = readStore("social_requests", {});
      state[requestCard.dataset.note] = "declined";
      writeStore("social_requests", state);
      requestCard.remove();
    }
    var action = event.target.closest("#contextMenu button");
    if (action) {
      var menu = $("#contextMenu");
      var id = menu.dataset.id;
      var root = id ? document.querySelector('[data-id="' + id + '"]') : null;
      if (action.dataset.action === "copy") {
        var link = "https://social.demo/p/" + id;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link);
        toast("Link copied");
      }
      if (action.dataset.action === "share" && root) openShare(root);
      if (action.dataset.action === "unfollow" && root && root.dataset.user) {
        writeStore("social_follows", followList().filter(function (user) { return user !== root.dataset.user; }));
        paint();
        toast("Unfollowed @" + root.dataset.user);
      }
      menu.hidden = true;
    }
  }

  function applyControl() {
    var state = controlState();
    var hidden = {};
    state.hidden.forEach(function (id) { hidden[id] = true; });

    if (!document.querySelector(".site-banner") && state.announcement) {
      var bar = document.createElement("div");
      bar.className = "site-banner";
      bar.textContent = state.announcement;
      document.body.prepend(bar);
      document.body.classList.add("has-banner");
    }

    if (state.maintenance && !document.querySelector(".maintenance")) {
      var wall = document.createElement("div");
      wall.className = "maintenance";
      wall.innerHTML = '<div class="maintenance-card"><img src="assets/icons/logo.svg" alt="" width="32" height="32"><h1>SOCIAL is paused</h1><p>The studio has taken the site offline for a moment. Nothing here is stored on a server.</p><a href="admin/index.html">Open the studio</a></div>';
      document.body.appendChild(wall);
    }

    $all(".post, .reel, .tile, .trend-card, .thread").forEach(function (el) {
      var id = el.dataset.id || "";
      var user = el.dataset.user || "";
      var block = !!hidden[id] || (!!user && isSuspended(user));
      if (el.classList.contains("thread") && isSuspended(id)) block = true;
      el.hidden = block;
      if (state.captions[id]) {
        el.dataset.caption = state.captions[id];
        var text = $(".caption-text", el);
        if (text) text.textContent = state.captions[id];
        var reelCap = $(".reel-caption", el);
        if (reelCap) reelCap.textContent = state.captions[id];
      }
    });

    $all(".story").forEach(function (story) {
      var name = $(".story-name", story);
      if (!name || name.textContent.trim() === "Your story") return;
      story.hidden = isSuspended(name.textContent.trim());
    });

    var feed = $("#feed");
    if (feed) {
      state.featured.slice().reverse().forEach(function (id) {
        var post = feed.querySelector('.post[data-id="' + id + '"]');
        if (post && !post.hidden) feed.prepend(post);
      });
    }

    $all(".post").forEach(function (post) {
      var user = directoryUser(post.dataset.user);
      var name = $(".username", post);
      if (!name || !user) return;
      var badge = $(".verified", name);
      if (user.verified && !badge) {
        name.appendChild(document.createTextNode(" "));
        var icon = document.createElement("i");
        icon.className = "bi bi-patch-check-fill verified";
        icon.setAttribute("aria-label", "Notable");
        name.appendChild(icon);
      }
      if (!user.verified && badge) badge.remove();
    });

    $all(".btn-follow").forEach(function (btn) {
      if (!isSuspended(btn.dataset.user)) return;
      btn.disabled = true;
      btn.textContent = "Paused";
    });

    var closed = $("#signupClosed");
    if (closed) {
      closed.hidden = state.signups;
      var submit = $("#registerForm button[type='submit']");
      if (submit) submit.disabled = !state.signups;
    }
  }

  function init() {
    if (document.body.classList.contains("auth-body")) {
      initAuth();
      applyControl();
      return;
    }
    inject();
    applyMe();
    $all(".js-reveal").forEach(function (button) {
      button.addEventListener("click", function () {
        var input = document.getElementById(button.dataset.target);
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        button.innerHTML = show ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
      });
    });
    initNav();
    initCreate();
    initComments();
    initProfile();
    initSettings();
    initNotes();
    initReels();
    bindMedia(document);
    paint(document);
    applyControl();
    $all("img").forEach(markLoaded);
    $("#copyLink").addEventListener("click", function () {
      var field = $("#shareLink");
      field.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(field.value).then(function () { toast("Link copied"); });
      } else {
        toast("Link copied");
      }
    });
    $("#closeSearch").addEventListener("click", closeSearch);
    $("#drawerBack").addEventListener("click", closeSearch);
    $("#searchInput").addEventListener("input", function () { renderSearch($("#searchInput").value); });
    $("#clearRecent").addEventListener("click", function () {
      writeStore("social_recent", []);
      renderSearch($("#searchInput").value);
    });
    document.addEventListener("click", function (event) {
      onClick(event);
      var menu = $("#moreMenu");
      var more = $("#moreButton");
      if (menu && !menu.hidden && more && !more.contains(event.target) && !menu.contains(event.target)) {
        menu.hidden = true;
        more.setAttribute("aria-expanded", "false");
      }
      var context = $("#contextMenu");
      if (context && !context.hidden && !context.contains(event.target)) context.hidden = true;
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        var searchInput = $("#searchInput");
        if (searchInput && document.activeElement === searchInput && searchInput.value) {
          searchInput.value = "";
          renderSearch("");
          return;
        }
        closeSearch();
        var context = $("#contextMenu");
        if (context) context.hidden = true;
        var more = $("#moreMenu");
        if (more) more.hidden = true;
        var open = $all(".overlay").filter(function (el) { return !el.hidden; });
        if (open.length) closeOverlay(open[open.length - 1]);
      }
      if (event.key === "/" && event.target && !/input|textarea/i.test(event.target.tagName)) {
        event.preventDefault();
        openSearch();
      }
    });
  }

  window.Social = {
    toast: toast,
    directory: DIRECTORY,
    comments: COMMENTS,
    currentUser: currentUser,
    openComments: openComments,
    openShare: openShare,
    paint: paint,
    bindMedia: bindMedia,
    formatCount: formatCount,
    readStore: readStore,
    writeStore: writeStore,
    applyControl: applyControl,
    lockScroll: lockScroll,
    unlockScroll: unlockScroll,
    markLoaded: markLoaded
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
