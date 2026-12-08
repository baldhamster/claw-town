/* =========================================================
   storage.js — 저장소 어댑터
   모든 저장은 'claw_town_orig_v1:' 네임스페이스를 쓴다.
   나중에 Supabase / Firebase 같은 외부 DB로 바꿀 때는
   STORAGE_ADAPTER.useDriver({ get, set, remove, keys }) 만 교체하면 된다.
   (드라이버는 동기 인터페이스. 원격 DB는 로컬 캐시를 드라이버로 두고
    백그라운드 동기화를 붙이는 방식 — README 참고)
   ========================================================= */
(function(){
  'use strict';
  var NS = 'claw_town_orig_v1:';

  var LocalDriver = {
    get: function(key){
      try { return window.localStorage.getItem(key); } catch(e){ return null; }
    },
    set: function(key, value){
      try { window.localStorage.setItem(key, value); return true; } catch(e){ return false; }
    },
    remove: function(key){
      try { window.localStorage.removeItem(key); } catch(e){}
    },
    keys: function(){
      var out = [];
      try {
        for(var i=0;i<window.localStorage.length;i++){
          var k = window.localStorage.key(i);
          if(k) out.push(k);
        }
      } catch(e){}
      return out;
    }
  };

  var STORAGE_ADAPTER = {
    namespace: NS,
    driver: LocalDriver,
    useDriver: function(driver){ if(driver) this.driver = driver; },
    get: function(key, dflt){
      var raw = this.driver.get(this.namespace + key);
      if(raw === null || raw === undefined) return dflt;
      try { return JSON.parse(raw); } catch(e){ return dflt; }
    },
    set: function(key, value){
      try { return this.driver.set(this.namespace + key, JSON.stringify(value)); }
      catch(e){ return false; }
    },
    del: function(key){ this.driver.remove(this.namespace + key); },
    keys: function(prefix){
      var p = this.namespace + (prefix || '');
      return this.driver.keys().filter(function(k){ return k.indexOf(p) === 0; })
        .map(function(k){ return k.slice(p.length); });
    },
    /* 전체 내보내기 / 가져오기 — 백업·이사용 */
    exportAll: function(){
      var data = {}, self = this;
      this.driver.keys().forEach(function(k){
        if(k.indexOf(self.namespace) === 0) data[k.slice(self.namespace.length)] = self.driver.get(k);
      });
      return data;
    },
    importAll: function(data){
      var self = this;
      Object.keys(data || {}).forEach(function(k){ self.driver.set(self.namespace + k, data[k]); });
    }
  };

  window.ClawTown = window.ClawTown || {};
  window.ClawTown.storage = STORAGE_ADAPTER;
})();
