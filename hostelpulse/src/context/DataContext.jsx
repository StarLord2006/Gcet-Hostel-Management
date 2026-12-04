import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { WEEKLY_MENU } from "../data/menuData";
import { supabase, isCloudEnabled } from "../lib/supabase";

const DataContext = createContext();

function load(key, fb) {
  try {
    const d = localStorage.getItem(key);
    return d ? JSON.parse(d) : fb;
  } catch {
    return fb;
  }
}

function save(key, d) {
  try {
    localStorage.setItem(key, JSON.stringify(d));
  } catch {
    // ignore quota errors
  }
}

function getDeviceId() {
  let id = localStorage.getItem("hp_device_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("hp_device_id", id);
  }
  return id;
}

function formatTime(iso) {
  if (!iso) return "Just now";
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function DataProvider({ children }) {
  const deviceId = getDeviceId();

  const [weeklyMenu, setWeeklyMenu] = useState(() => load("hp_v2_weekly_menu", WEEKLY_MENU));
  const [accessCode, setAccessCode] = useState(() => localStorage.getItem("hp_v2_access_code") || "hostel2024");

  const allDishes = useMemo(
    () => Object.values(weeklyMenu).flatMap(dayObj => Object.values(dayObj).flat()),
    [weeklyMenu]
  );

  const [complaints, setComplaints] = useState(() => (isCloudEnabled ? [] : load("hp_v2_complaints", [])));
  const [dishSuggestions, setDishSuggestions] = useState(() => (isCloudEnabled ? [] : load("hp_v2_suggestions", [])));
  const [nglMessages, setNglMessages] = useState(() => (isCloudEnabled ? [] : load("hp_v2_ngl", [])));
  const [notices, setNotices] = useState(() => (isCloudEnabled ? [] : load("hp_v2_notices", [])));
  const [lostFound, setLostFound] = useState(() => (isCloudEnabled ? [] : load("hp_v2_lf", [])));
  const [dishStats, setDishStats] = useState(() => (isCloudEnabled ? {} : load("hp_v2_dish_stats", {})));
  const [appUpvoteCount, setAppUpvoteCount] = useState(() => (isCloudEnabled ? 0 : load("hp_v2_app_upvotes", 0)));
  const [hasUpvotedApp, setHasUpvotedApp] = useState(() => load("hp_v2_app_upvoted", false));
  const [appReviews, setAppReviews] = useState(() => (isCloudEnabled ? [] : load("hp_v2_app_reviews", [])));

  const [myVotes, setMyVotes] = useState(() => load("hp_v2_votes", {}));
  const [mySuggestionVotes, setMySuggestionVotes] = useState(() => load("hp_v2_sug_votes", {}));

  useEffect(() => { save("hp_v2_weekly_menu", weeklyMenu); }, [weeklyMenu]);
  useEffect(() => { localStorage.setItem("hp_v2_access_code", accessCode); }, [accessCode]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_complaints", complaints); }, [complaints]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_suggestions", dishSuggestions); }, [dishSuggestions]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_ngl", nglMessages); }, [nglMessages]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_notices", notices); }, [notices]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_lf", lostFound); }, [lostFound]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_dish_stats", dishStats); }, [dishStats]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_app_upvotes", appUpvoteCount); }, [appUpvoteCount]);
  useEffect(() => { if (!isCloudEnabled) save("hp_v2_app_reviews", appReviews); }, [appReviews]);
  useEffect(() => { save("hp_v2_app_upvoted", hasUpvotedApp); }, [hasUpvotedApp]);
  useEffect(() => { save("hp_v2_votes", myVotes); }, [myVotes]);
  useEffect(() => { save("hp_v2_sug_votes", mySuggestionVotes); }, [mySuggestionVotes]);

  const fetchAllFromCloud = useCallback(async () => {
    if (!supabase) return;

    const [
      { data: drData },
      { data: dsData },
      { data: cData },
      { data: nglData },
      { data: nData },
      { data: lfData },
      { data: revData },
      { data: upData },
      { data: cfgData },
    ] = await Promise.all([
      supabase.from("dish_ratings").select("*"),
      supabase.from("dish_suggestions").select("*").order("votes", { ascending: false }),
      supabase.from("complaints").select("*").order("created_at", { ascending: false }),
      supabase.from("ngl_messages").select("*").order("created_at", { ascending: false }),
      supabase.from("notices").select("*").order("created_at", { ascending: false }),
      supabase.from("lost_found").select("*").order("created_at", { ascending: false }),
      supabase.from("app_reviews").select("*").order("created_at", { ascending: false }),
      supabase.from("app_upvotes").select("device_id"),
      supabase.from("app_config").select("*"),
    ]);

    if (drData) {
      const grouped = {};
      drData.forEach(row => {
        if (!grouped[row.dish_id]) grouped[row.dish_id] = { sum: 0, count: 0, userRating: 0, tags: [], photo: null };
        if (row.stars > 0) {
          grouped[row.dish_id].sum += row.stars;
          grouped[row.dish_id].count += 1;
        }
        if (row.device_id === deviceId) {
          grouped[row.dish_id].userRating = row.stars || 0;
          grouped[row.dish_id].tags = row.tags || [];
        }
        if (row.photo_url && !grouped[row.dish_id].photo) {
          grouped[row.dish_id].photo = row.photo_url;
        }
      });
      setDishStats(grouped);
    }

    if (dsData) setDishSuggestions(dsData.map(r => ({ ...r, time: formatTime(r.created_at) })));
    if (cData) setComplaints(cData.map(r => ({ ...r, photo: r.photo_url, time: formatTime(r.created_at) })));
    if (nglData) setNglMessages(nglData.map(r => ({ ...r, photo: r.photo_url, time: formatTime(r.created_at) })));
    if (nData) setNotices(nData.map(r => ({ ...r, photo: r.photo_url, time: formatTime(r.created_at) })));
    if (lfData) setLostFound(lfData.map(r => ({ ...r, img: r.img_url, time: formatTime(r.created_at) })));
    if (revData) setAppReviews(revData.map(r => ({ ...r, time: formatTime(r.created_at) })));
    if (upData) {
      setAppUpvoteCount(upData.length);
      setHasUpvotedApp(upData.some(u => u.device_id === deviceId));
    }
    if (cfgData) {
      const menuCfg = cfgData.find(r => r.key === "weekly_menu");
      if (menuCfg?.value) setWeeklyMenu(menuCfg.value);
      const codeCfg = cfgData.find(r => r.key === "access_code");
      if (codeCfg?.value) setAccessCode(String(codeCfg.value));
    }
  }, [deviceId]);

  useEffect(() => {
    if (!supabase) return;
    fetchAllFromCloud();

    const channel = supabase
      .channel("hostel-live")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchAllFromCloud();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchAllFromCloud]);

  const saveConfigToCloud = async (key, value) => {
    if (!supabase) return;
    try {
      await supabase.from("app_config").upsert({ key, value, updated_at: new Date().toISOString() });
    } catch {
      // ignore if app_config table hasn't been created yet
    }
  };

  const upsertDishRow = async (dishId, patch) => {
    if (!supabase) return;
    const cur = dishStats[dishId] || { userRating: 0, tags: [], photo: null };
    await supabase.from("dish_ratings").upsert({
      dish_id: dishId,
      device_id: deviceId,
      stars: patch.stars ?? cur.userRating,
      tags: patch.tags ?? cur.tags,
      photo_url: patch.photo_url ?? cur.photo,
    }, { onConflict: "dish_id,device_id" });
  };

  const rateDish = async (dishId, stars) => {
    setDishStats(prev => {
      const cur = prev[dishId] || { sum: 0, count: 0, userRating: 0, tags: [], photo: null };
      const hadRating = cur.userRating > 0;
      const newSum = cur.sum - (hadRating ? cur.userRating : 0) + stars;
      const newCount = hadRating ? cur.count : cur.count + 1;
      return { ...prev, [dishId]: { ...cur, sum: newSum, count: newCount, userRating: stars } };
    });
    await upsertDishRow(dishId, { stars });
  };

  const toggleDishTag = async (dishId, tag) => {
    let nextTags = [];
    setDishStats(prev => {
      const cur = prev[dishId] || { sum: 0, count: 0, userRating: 0, tags: [], photo: null };
      const has = cur.tags.includes(tag);
      nextTags = has ? cur.tags.filter(t => t !== tag) : [...cur.tags, tag];
      return { ...prev, [dishId]: { ...cur, tags: nextTags } };
    });
    await upsertDishRow(dishId, { tags: nextTags });
  };

  const attachDishPhoto = async (dishId, photoUrl) => {
    setDishStats(prev => {
      const cur = prev[dishId] || { sum: 0, count: 0, userRating: 0, tags: [], photo: null };
      return { ...prev, [dishId]: { ...cur, photo: photoUrl } };
    });
    await upsertDishRow(dishId, { photo_url: photoUrl });
  };

  const addDishSuggestion = async (text) => {
    const temp = { id: "sug-" + Date.now(), name: text, votes: 1, time: "Just now" };
    setDishSuggestions(prev => [temp, ...prev]);
    if (supabase) await supabase.from("dish_suggestions").insert({ name: text, votes: 1 });
  };

  const voteDishSuggestion = async (id) => {
    if (mySuggestionVotes[id]) return;
    setMySuggestionVotes(p => ({ ...p, [id]: true }));
    const target = dishSuggestions.find(s => s.id === id);
    const nextVotes = (target?.votes || 0) + 1;
    setDishSuggestions(prev => prev.map(s => s.id === id ? { ...s, votes: nextVotes } : s));
    if (supabase) await supabase.from("dish_suggestions").update({ votes: nextVotes }).eq("id", id);
  };

  const addComplaint = async (c) => {
    const temp = { ...c, id: "c-" + Date.now(), votes: 1, status: "seen", time: "Just now" };
    setComplaints(prev => [temp, ...prev]);
    if (supabase) {
      await supabase.from("complaints").insert({
        category: c.category,
        title: c.title,
        body: c.body || "",
        location: c.location || "Hostel",
        photo_url: c.photo || null,
        votes: 1,
      });
    }
  };

  const voteComplaint = async (id, dir) => {
    if (myVotes[id] === dir) return;
    const prevVote = myVotes[id] || 0;
    setMyVotes(p => ({ ...p, [id]: dir }));
    const target = complaints.find(c => c.id === id);
    const nextVotes = (target?.votes || 0) - prevVote + dir;
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, votes: nextVotes } : c));
    if (supabase) await supabase.from("complaints").update({ votes: nextVotes }).eq("id", id);
  };

  const addNglMessage = async (msg) => {
    const temp = { ...msg, id: "ngl-" + Date.now(), time: "Just now", reactions: {} };
    setNglMessages(prev => [temp, ...prev]);
    if (supabase) {
      await supabase.from("ngl_messages").insert({
        alias: msg.alias,
        text: msg.text || "",
        photo_url: msg.photo || null,
        reactions: {},
      });
    }
  };

  const reactNgl = async (id, emoji) => {
    const target = nglMessages.find(m => m.id === id);
    const nextReactions = { ...(target?.reactions || {}), [emoji]: ((target?.reactions || {})[emoji] || 0) + 1 };
    setNglMessages(prev => prev.map(m => m.id === id ? { ...m, reactions: nextReactions } : m));
    if (supabase) await supabase.from("ngl_messages").update({ reactions: nextReactions }).eq("id", id);
  };

  const addNotice = async (notice) => {
    const temp = { ...notice, id: "not-" + Date.now(), time: "Just now" };
    setNotices(prev => [temp, ...prev]);
    if (supabase) {
      await supabase.from("notices").insert({
        tag: notice.tag,
        title: notice.title,
        body: notice.body || "",
        photo_url: notice.photo || null,
      });
    }
  };

  const addLostFoundItem = async (item) => {
    const temp = { ...item, id: "lf-" + Date.now(), time: "Just now", claimed: false };
    setLostFound(prev => [temp, ...prev]);
    if (supabase) {
      await supabase.from("lost_found").insert({
        type: item.type,
        name: item.name,
        loc: item.loc || "Hostel",
        details: item.details || "",
        img_url: item.img || null,
        claimed: false,
      });
    }
  };

  const claimLostFoundItem = async (id) => {
    setLostFound(prev => prev.map(i => i.id === id ? { ...i, claimed: true } : i));
    if (supabase) await supabase.from("lost_found").update({ claimed: true }).eq("id", id);
  };

  const toggleAppUpvote = async () => {
    const next = !hasUpvotedApp;
    setHasUpvotedApp(next);
    setAppUpvoteCount(c => Math.max(0, c + (next ? 1 : -1)));
    if (supabase) {
      if (next) await supabase.from("app_upvotes").upsert({ device_id: deviceId });
      else await supabase.from("app_upvotes").delete().eq("device_id", deviceId);
    }
  };

  const addAppReview = async (review) => {
    const temp = { ...review, id: "rev-" + Date.now(), time: "Just now" };
    setAppReviews(prev => [temp, ...prev]);
    if (supabase) await supabase.from("app_reviews").insert({ rating: review.rating, text: review.text });
  };

  // ==================== ADMIN POWERS ====================
  const addMenuDish = async (day, meal, name) => {
    const newDish = { id: `${day}-${meal}-${Date.now()}`, name: name.trim(), day, meal };
    const nextMenu = {
      ...weeklyMenu,
      [day]: { ...weeklyMenu[day], [meal]: [...(weeklyMenu[day]?.[meal] || []), newDish] },
    };
    setWeeklyMenu(nextMenu);
    await saveConfigToCloud("weekly_menu", nextMenu);
  };

  const updateMenuDish = async (day, meal, dishId, newName) => {
    const nextMenu = {
      ...weeklyMenu,
      [day]: {
        ...weeklyMenu[day],
        [meal]: (weeklyMenu[day]?.[meal] || []).map(d => d.id === dishId ? { ...d, name: newName.trim() } : d),
      },
    };
    setWeeklyMenu(nextMenu);
    await saveConfigToCloud("weekly_menu", nextMenu);
  };

  const deleteMenuDish = async (day, meal, dishId) => {
    const nextMenu = {
      ...weeklyMenu,
      [day]: {
        ...weeklyMenu[day],
        [meal]: (weeklyMenu[day]?.[meal] || []).filter(d => d.id !== dishId),
      },
    };
    setWeeklyMenu(nextMenu);
    await saveConfigToCloud("weekly_menu", nextMenu);
  };

  const resetMenuToDefault = async () => {
    setWeeklyMenu(WEEKLY_MENU);
    await saveConfigToCloud("weekly_menu", WEEKLY_MENU);
  };

  const replaceWeeklyMenu = async (newMenu) => {
    setWeeklyMenu(newMenu);
    await saveConfigToCloud("weekly_menu", newMenu);
  };

  const deleteNglMessage = async (id) => {
    setNglMessages(prev => prev.filter(m => m.id !== id));
    if (supabase) await supabase.from("ngl_messages").delete().eq("id", id);
  };

  const removeNglPhoto = async (id) => {
    setNglMessages(prev => prev.map(m => m.id === id ? { ...m, photo: null } : m));
    if (supabase) await supabase.from("ngl_messages").update({ photo_url: null }).eq("id", id);
  };

  const updateComplaintStatus = async (id, status) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    if (supabase) await supabase.from("complaints").update({ status }).eq("id", id);
  };

  const deleteComplaint = async (id) => {
    setComplaints(prev => prev.filter(c => c.id !== id));
    if (supabase) await supabase.from("complaints").delete().eq("id", id);
  };

  const removeComplaintPhoto = async (id) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, photo: null } : c));
    if (supabase) await supabase.from("complaints").update({ photo_url: null }).eq("id", id);
  };

  const deleteNotice = async (id) => {
    setNotices(prev => prev.filter(n => n.id !== id));
    if (supabase) await supabase.from("notices").delete().eq("id", id);
  };

  const removeNoticePhoto = async (id) => {
    setNotices(prev => prev.map(n => n.id === id ? { ...n, photo: null } : n));
    if (supabase) await supabase.from("notices").update({ photo_url: null }).eq("id", id);
  };

  const deleteLostFoundItem = async (id) => {
    setLostFound(prev => prev.filter(i => i.id !== id));
    if (supabase) await supabase.from("lost_found").delete().eq("id", id);
  };

  const removeLostFoundPhoto = async (id) => {
    setLostFound(prev => prev.map(i => i.id === id ? { ...i, img: null } : i));
    if (supabase) await supabase.from("lost_found").update({ img_url: null }).eq("id", id);
  };

  const removeDishPhoto = async (dishId) => {
    setDishStats(prev => {
      const cur = prev[dishId];
      if (!cur) return prev;
      return { ...prev, [dishId]: { ...cur, photo: null } };
    });
    if (supabase) await supabase.from("dish_ratings").update({ photo_url: null }).eq("dish_id", dishId);
  };

  const toggleLostFoundClaim = async (id) => {
    const target = lostFound.find(i => i.id === id);
    const next = !target?.claimed;
    setLostFound(prev => prev.map(i => i.id === id ? { ...i, claimed: next } : i));
    if (supabase) await supabase.from("lost_found").update({ claimed: next }).eq("id", id);
  };

  const deleteDishSuggestion = async (id) => {
    setDishSuggestions(prev => prev.filter(s => s.id !== id));
    if (supabase) await supabase.from("dish_suggestions").delete().eq("id", id);
  };

  const deleteAppReview = async (id) => {
    setAppReviews(prev => prev.filter(r => r.id !== id));
    if (supabase) await supabase.from("app_reviews").delete().eq("id", id);
  };

  const updateAccessCode = async (newCode) => {
    const clean = newCode.trim();
    if (!clean) return;
    setAccessCode(clean);
    await saveConfigToCloud("access_code", clean);
  };

  return (
    <DataContext.Provider value={{
      isCloudEnabled,
      weeklyMenu,
      allDishes,
      accessCode,
      dishStats,
      rateDish,
      toggleDishTag,
      attachDishPhoto,
      dishSuggestions,
      addDishSuggestion,
      voteDishSuggestion,
      mySuggestionVotes,
      complaints,
      addComplaint,
      voteComplaint,
      myVotes,
      nglMessages,
      addNglMessage,
      reactNgl,
      notices,
      addNotice,
      lostFound,
      addLostFoundItem,
      claimLostFoundItem,
      appUpvoteCount,
      hasUpvotedApp,
      toggleAppUpvote,
      appReviews,
      addAppReview,
      // Admin actions
      addMenuDish,
      updateMenuDish,
      deleteMenuDish,
      resetMenuToDefault,
      replaceWeeklyMenu,
      deleteNglMessage,
      removeNglPhoto,
      updateComplaintStatus,
      deleteComplaint,
      removeComplaintPhoto,
      deleteNotice,
      removeNoticePhoto,
      deleteLostFoundItem,
      removeLostFoundPhoto,
      removeDishPhoto,
      toggleLostFoundClaim,
      deleteDishSuggestion,
      deleteAppReview,
      updateAccessCode,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() { return useContext(DataContext); }
