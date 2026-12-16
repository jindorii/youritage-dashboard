/* ============================================================
   유리티지 스튜디오 · Firebase 동기화 레이어
   ------------------------------------------------------------
   firebase-config.js 의 window.FIREBASE_CONFIG 가 채워져 있을 때만
   Firestore Web SDK(compat CDN)를 불러와 실시간 구독을 시작합니다.
   설정이 없으면 아무 것도 하지 않고, app.js 는 로컬 저장 모드로 동작합니다.

   컬렉션
   - messages : 사내 채팅방 메시지
       { channel, author, authorId, dept, text, createdAt(ms) }
   - agents   : AI 비서 상태
       { name, alias, role, dept, status, currentTask, emoji, color, updatedAt(ms) }
   - tasks    : 내 차례 체크리스트 + 부서 보드 카드
       { title, dept, assignee, done, isMyTurn, kind, board, stage, owner, createdAt(ms) }
   ============================================================ */
(function () {
  'use strict';

  var SDK_VERSION = '10.12.2';
  var BASE = 'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/';
  var CHANNEL = 'youritage-studio';
  var MESSAGE_LIMIT = 300;

  var db = null;
  var booting = null;

  function getConfig() {
    var c = window.FIREBASE_CONFIG;
    if (c && typeof c === 'object' && c.projectId && c.apiKey) return c;
    return null;
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement('script');
      el.src = src;
      el.async = true;
      el.crossOrigin = 'anonymous';
      el.onload = function () { resolve(); };
      el.onerror = function () { reject(new Error('SDK 로드 실패: ' + src)); };
      document.head.appendChild(el);
    });
  }

  function boot() {
    if (db) return Promise.resolve(db);
    if (booting) return booting;

    var cfg = getConfig();
    if (!cfg) return Promise.reject(new Error('FIREBASE_CONFIG 가 비어 있습니다.'));

    booting = loadScript(BASE + 'firebase-app-compat.js')
      .then(function () {
        if (window.firebase.firestore) return null;
        return loadScript(BASE + 'firebase-firestore-compat.js');
      })
      .then(function () {
        var fb = window.firebase;
        var app = (fb.apps && fb.apps.length) ? fb.app() : fb.initializeApp(cfg);
        var store = app.firestore();
        // 오프라인에서도 마지막 화면을 유지 (실패해도 무시)
        if (store.enablePersistence) {
          return store.enablePersistence({ synchronizeTabs: true })
            .catch(function () { return null; })
            .then(function () { return store; });
        }
        return store;
      })
      .then(function (store) {
        db = store;
        booting = null;
        return db;
      })
      .catch(function (err) {
        booting = null;
        throw err;
      });

    return booting;
  }

  function plain(id, data) {
    var out = { id: id };
    if (!data) return out;
    Object.keys(data).forEach(function (k) { out[k] = data[k]; });
    return out;
  }

  function subscribe(collectionName, cb, options) {
    var opts = options || {};
    var unsub = null;
    var cancelled = false;

    boot().then(function (store) {
      if (cancelled) return;
      var ref = store.collection(collectionName);
      if (opts.orderBy) ref = ref.orderBy(opts.orderBy);
      if (opts.desc) ref = ref.orderBy(opts.orderBy, 'desc');
      if (opts.limit) ref = ref.limit(opts.limit);

      unsub = ref.onSnapshot(
        function (snap) {
          var rows = [];
          snap.forEach(function (doc) {
            var data = doc.data() || {};
            if (opts.filter && !opts.filter(data)) return;
            rows.push(plain(doc.id, data));
          });
          cb(null, rows);
        },
        function (err) { cb(err); }
      );
    }).catch(function (err) { cb(err); });

    return function unsubscribe() {
      cancelled = true;
      if (unsub) unsub();
    };
  }

  function sortedByCreated(rows) {
    return rows.sort(function (a, b) {
      return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
    });
  }

  window.StudioSync = {
    isConfigured: function () { return !!getConfig(); },

    config: function () { return getConfig(); },

    projectId: function () {
      var cfg = getConfig();
      return cfg ? cfg.projectId : '';
    },

    apiKey: function () {
      var cfg = getConfig();
      return cfg ? cfg.apiKey : '';
    },

    boot: boot,

    /* ── 첫 연결 시 초기 사무실 데이터 올리기 ────────── */
    ensureSeed: function (seed) {
      return boot().then(function (store) {
        return Promise.all([
          store.collection('agents').limit(1).get(),
          store.collection('messages').limit(1).get(),
          store.collection('tasks').limit(1).get()
        ]).then(function (snaps) {
          var empty = snaps.every(function (s) { return s.empty; });
          if (!empty) return false;

          var batch = store.batch();
          var write = function (name, rows) {
            (rows || []).forEach(function (row) {
              var data = {};
              Object.keys(row).forEach(function (k) { if (k !== 'id') data[k] = row[k]; });
              batch.set(store.collection(name).doc(row.id), data);
            });
          };
          write('agents', seed.agents);
          write('tasks', seed.tasks);
          write('messages', seed.messages);
          return batch.commit().then(function () { return true; });
        });
      });
    },

    /* ── messages ─────────────────────────────────── */
    subscribeMessages: function (cb) {
      return subscribe('messages', function (err, rows) {
        if (err) return cb(err);
        var filtered = rows.filter(function (m) {
          return (m.channel || CHANNEL) === CHANNEL;
        });
        cb(null, sortedByCreated(filtered));
      }, { orderBy: 'createdAt', limit: MESSAGE_LIMIT });
    },

    addMessage: function (msg) {
      return boot().then(function (store) {
        return store.collection('messages').add({
          channel: CHANNEL,
          author: msg.author,
          authorId: msg.authorId,
          dept: msg.dept || '',
          text: msg.text,
          client: msg.client || 'web',
          createdAt: Date.now()
        });
      });
    },

    /* ── agents ───────────────────────────────────── */
    subscribeAgents: function (cb) {
      return subscribe('agents', function (err, rows) {
        if (err) return cb(err);
        cb(null, rows);
      });
    },

    saveAgent: function (agent) {
      return boot().then(function (store) {
        var data = {};
        Object.keys(agent).forEach(function (k) {
          if (k !== 'id') data[k] = agent[k];
        });
        data.updatedAt = Date.now();
        return store.collection('agents').doc(agent.id).set(data, { merge: true });
      });
    },

    deleteAgent: function (id) {
      return boot().then(function (store) {
        return store.collection('agents').doc(id).delete();
      });
    },

    /* ── tasks (내 차례 + 보드 카드) ───────────────── */
    subscribeTasks: function (cb) {
      return subscribe('tasks', function (err, rows) {
        if (err) return cb(err);
        cb(null, rows);
      });
    },

    saveTask: function (task) {
      return boot().then(function (store) {
        var data = {};
        Object.keys(task).forEach(function (k) {
          if (k !== 'id') data[k] = task[k];
        });
        data.updatedAt = Date.now();
        return store.collection('tasks').doc(task.id).set(data, { merge: true });
      });
    },

    deleteTask: function (id) {
      return boot().then(function (store) {
        return store.collection('tasks').doc(id).delete();
      });
    },

    CHANNEL: CHANNEL
  };
})();
