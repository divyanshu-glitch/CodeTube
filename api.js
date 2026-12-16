/* Public YouTube v3 client. No OAuth or account mutations. */
'use strict';
window.Tube = (() => {
  const config = window.CODETUBE;
  const pending = new Map(), videos = new Map(), lists = new Map();
  const channels = [], errors = new Set(), more = new Map();
  const minute = 60000, day = 1440 * minute;
  const videoId = /^[\w-]{11}$/;
  const unique = a => [...new Set(a.filter(Boolean))];
  const key = () => {
    try { return sessionStorage.getItem('ct.key') || config.apiKey.trim(); }
    catch { return config.apiKey.trim(); }
  };
  const image = t => (t?.maxres || t?.standard || t?.high || t?.medium || t?.default)?.url || '';
  const shortImage = t => (t?.medium || t?.default)?.url || '';
  const prefix = 'ct.api3.';
  function cacheKeys() {
    return Object.keys(localStorage).filter(k => k.startsWith(prefix));
  }
  function purge(all = false) {
    try {
      for (const k of cacheKeys()) {
        if (all || JSON.parse(localStorage.getItem(k)).until <= Date.now()) localStorage.removeItem(k);
      }
    } catch { /* Cache unavailable */ }
  }
  purge();
  function save(name, data, ttl) {
    if (!ttl) return;
    try {
      const raw = JSON.stringify({until: Date.now() + ttl, data});
      if (raw.length > 900000) return;
      const keys = cacheKeys();
      let size = keys.reduce((n,k) => n + localStorage.getItem(k).length, raw.length);
      for (const k of keys) {
        if (size < 1700000) break;
        size -= localStorage.getItem(k).length;
        localStorage.removeItem(k);
      }
      localStorage.setItem(name,raw);
    } catch { purge(true); }
  }
  async function request(resource, params, ttl=0, credential=key()) {
    const url = new URL('https://www.googleapis.com/youtube/v3/' + resource);
    url.search = new URLSearchParams(params);
    const name = prefix + resource + url.search;
    if (ttl) {
      try {
        const hit = JSON.parse(localStorage.getItem(name));
        if (hit?.until > Date.now()) return hit.data;
      } catch { /* A blocked cache should never prevent playback. */ }
    }
    if (pending.has(name)) return pending.get(name);
    const task = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 16000);
      let response, json;
      try {
        response = await fetch(url,{headers:{'X-Goog-Api-Key':credential},signal:controller.signal,cache:'no-store'});
        json = await response.json();
      } catch {
        throw new Error('YouTube could not be reached. Check your connection or content blocker and retry.');
      } finally { clearTimeout(timeout); }
      if (!response.ok || json.error) {
        const reason = json.error?.errors?.[0]?.reason || '';
        if (/quota|dailyLimit|rateLimit/i.test(reason + json.error?.message) || response.status === 429)
          throw new Error('YouTube request limit reached. Check your project quotas or try again later.');
        if (/notFound|playlistItemsNotAccessible|invalidPageToken/i.test(reason) || response.status === 404)
          throw new Error('This YouTube collection is unavailable or has changed. Refresh to start again.');
        throw new Error('YouTube rejected the request. Check your API key, enabled API and allowed website origins.');
      }
      save(name,json,ttl);
      return json;
    })();
    pending.set(name,task);
    try { return await task; } finally { pending.delete(name); }
  }
  async function resolve(source, credential, verify=false) {
    const r = await request('channels',{part:'snippet,contentDetails,statistics,brandingSettings',forHandle:source.handle},verify?0:6*60*minute,credential);
    const c = r.items?.[0];
    if (!c?.contentDetails?.relatedPlaylists?.uploads) throw new Error('Unable to resolve @' + source.handle + ' on YouTube.');
    return {...source,id:c.id,name:c.snippet.title,avatar:shortImage(c.snippet.thumbnails),
      uploads:c.contentDetails.relatedPlaylists.uploads,description:c.snippet.description,
      subscribers:c.statistics?.hiddenSubscriberCount ? null : c.statistics?.subscriberCount,
      banner:c.brandingSettings?.image?.bannerExternalUrl};
  }
  const verify = credential => resolve(config.channels[0],credential,true);
  async function settle(tasks) {
    const results = await Promise.allSettled(tasks);
    for (const r of results) if (r.status==='rejected') errors.add(r.reason.message);
    return results.filter(r=>r.status==='fulfilled').map(r=>r.value);
  }
  function seconds(iso) {
    const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso || '');
    return match ? [86400,3600,60,1].reduce((n,m,i)=>n+m*Number(match[i+1]||0),0) : 0;
  }
  // Educational allowlist. Exclude off-topic announcements even on the two approved channels.
  const subjects = {
    HTML:/\bhtml5?\b/i, CSS:/\bcss3?\b|tailwind|flexbox|bootstrap/i,
    JavaScript:/javascript|\bjs\b|reactjs|nodejs|ecmascript/i, Python:/python|django|flask|pandas|numpy|pycharm|fastapi/i,
    'C Programming':/\bc(?!\+\+|#)\s*(?:language|programming|tutorial|course|in hindi)|\bin c\b(?!\+)|\bc lang\b/i,
    'C++':/c\+\+|\bcpp\b/i, Java:/\bjava\b|spring boot|jdk|jvm/i,
    DSA:/\bdsa\b|data structure|algorithm|array|linked list|leetcode|recursion|dynamic programming|binary tree|\bstacks?\b|\bqueues?\b|graph theory|sorting|backtracking|hashmap/i,
    'Web Development':/\bweb\b|frontend|front.end|back.end|backend|website|html|css|javascript|typescript|react|angular|nextjs|nodejs|vue\.?js|django|express\.?js|mern|full.stack|\.js\b|fastapi/i,
    AI:/\bai\b|artificial intelligence|llms?\b|gpt|gemini|claude|rag\b|deep learning|neural network|langchain/i,
    'Machine Learning':/machine learning|\bml\b|deep learning|neural network|tensorflow|scikit|pytorch|linear regression/i,
    GitHub:/\bgit\b|github|gitlab/i, SQL:/sql|database|dbms|mongodb|postgres/i,
    'Android Development':/android|kotlin|flutter|react native/i, Projects:/project|clone|build a|build your|portfolio website/i
  };
  function classify(title) {
    const tags = Object.keys(subjects).filter(t=>subjects[t].test(title));
    const coding = /cod(e|ing|er)|programming|software|computer science|computer network|\bcs\b|devops|developer|development|docker|kubernetes|linux|terminal|operating system|cyber.?security|data science|data analy|data engineering|system design|cloud computing|\baws\b|\bapi\b|\bapis\b|golang|\brust\b|\bgo language\b|php|c#|ruby|typescript|swift|vscode|vs code|oop|debug|compiler|app dev|blockchain|numpy|pandas|regex|pointers|functions in|loops in|mathematics for/i;
    if (!tags.some(t=>t!=='Projects') && !coding.test(title)) return null;
    if (/\bvlog\b|farewell|placement reveal|giveaway|salary reveal|my wedding|unboxing/i.test(title)) return null;
    return tags;
  }
  function normalize(item) {
    const {snippet:s,status,contentDetails,liveStreamingDetails:live,statistics} = item;
    const channel = channels.find(c=>c.id===s?.channelId);
    if (!channel || status?.privacyStatus!=='public' || !videoId.test(item.id)) return;
    const tags = classify(s.title);
    if (!tags) return;
    const state = live?.actualEndTime ? 'none' : live?.actualStartTime ? 'live' : s.liveBroadcastContent || 'none';
    return {id:item.id,title:s.title,description:s.description||'',published:s.publishedAt,channel,
      thumbnail:image(s.thumbnails),duration:seconds(contentDetails?.duration),views:statistics?.viewCount,
      embed:status.embeddable!==false,state,start:live?.scheduledStartTime,tags,
      link:'https://www.youtube.com/watch?v='+item.id};
  }
  async function details(ids, fresh=false) {
    const wanted = unique(ids).filter(id=>videoId.test(id));
    const missing = wanted.filter(id=>fresh || !videos.has(id));
    for (let i=0;i<missing.length;i+=50) {
      const group = missing.slice(i,i+50);
      const r = await request('videos',{part:'snippet,statistics,contentDetails,status,liveStreamingDetails',id:group.join(',')},fresh?0:10*minute);
      for (const id of group) videos.delete(id);
      for (const item of r.items) {
        const v = normalize(item);
        if (v) videos.set(v.id,v);
      }
    }
    return wanted.map(id=>videos.get(id)).filter(Boolean);
  }
  async function entries(id, token='', fresh=false) {
    const r = await request('playlistItems',{part:'contentDetails',playlistId:id,maxResults:config.pageSize,...(token?{pageToken:token}:{})},fresh?0:30*minute);
    return {ids:r.items.map(i=>i.contentDetails?.videoId).filter(Boolean),next:r.nextPageToken};
  }
  async function uploads(selected=channels, first=false) {
    const pages = await settle(selected.filter(c=>first||more.get(c.id)).map(async c=>
      ({c,...await entries(c.uploads, first?'':more.get(c.id),first)})));
    const found = await details(pages.flatMap(p=>p.ids));
    for (const page of pages) more.set(page.c.id,page.next);
    return found;
  }
  async function search(params, selected=channels) {
    const pages = await settle(selected.map(c=>request('search',{channelId:c.id,type:'video',part:'id',
      maxResults:params.eventType?50:12,...params},params.eventType?config.eventCacheMinutes*minute:day)));
    return details(pages.flatMap(page=>page.items.map(i=>i.id.videoId)),Boolean(params.eventType));
  }
  async function playlists(c,token='') {
    const r = await request('playlists',{channelId:c.id,part:'snippet,contentDetails,status',maxResults:50,...(token?{pageToken:token}:{})},6*60*minute);
    for (const p of r.items) {
      if (p.status?.privacyStatus!=='public'||p.snippet.channelId!==c.id||!classify(p.snippet.title)) continue;
      lists.set(p.id,{id:p.id,channel:c,title:p.snippet.title,thumbnail:image(p.snippet.thumbnails),count:p.contentDetails.itemCount});
    }
    c.playlistToken=r.nextPageToken;
  }
  async function init(home, withLists) {
    channels.push(...await settle(config.channels.map(src=>resolve(src,key()))));
    if (!channels.length) throw new Error([...errors][0] || 'No channels found.');
    const tasks = [uploads(channels,true)];
    if (withLists) tasks.push(...channels.map(c=>playlists(c)));
    if (home) tasks.push(search({eventType:'live'}),search({eventType:'upcoming'}));
    await settle(tasks);
  }
  return {key,verify,init,more,channels,lists,videos,details,uploads,entries,search,playlists,settle,errors,purge,subjects};
})();
