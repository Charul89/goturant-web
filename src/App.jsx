import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crosshair,
  LogOut,
  MapPin,
  Menu,
  MessageSquareHeart,
  Package,
  Phone,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Star,
  Target,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { createWebSupabase } from './supabaseClient';
import { LegalModal } from './components/LegalModal';
import { WhatWeOfferSection } from './components/WhatWeOfferSection';
import { WebLiveMap } from './components/WebLiveMap';
import {
  BlackFooter,
  DownloadNowSection,
  EarnCaptainSection,
  OurServicesSection,
  PARCEL_SERVICE_META,
  SERVICES_META,
} from './components/ServicesAndDownload';

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const km = R * (2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
  return Math.max(0.5, Number(km.toFixed(1)));
}

export default function App() {
  const [supabase] = useState(() => createWebSupabase());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [legalTopic, setLegalTopic] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [webStep, setWebStep] = useState('hero'); // 'hero' | 'book'
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackStars, setFeedbackStars] = useState(5);
  const [feedbackPhone, setFeedbackPhone] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const [settings, setSettings] = useState({});
  const [pricing, setPricing] = useState([]);
  const [cityPricing, setCityPricing] = useState([]);
  const [localPlaces, setLocalPlaces] = useState([]);
  const [freeCaptains, setFreeCaptains] = useState([]);
  const [serviceRegions, setServiceRegions] = useState([]);

  // Auth & Profile (Google Sign-In + Mandatory OTP Verification)
  const [phoneInput, setPhoneInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [otpChannel, setOtpChannel] = useState('whatsapp'); // 'whatsapp' | 'sms'
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [googleUser, setGoogleUser] = useState(null);
  const [needsGooglePhone, setNeedsGooglePhone] = useState(false);
  const [googleSigningIn, setGoogleSigningIn] = useState(false);
  const [refInput, setRefInput] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    return (p.get('ref') || localStorage.getItem('goturant_ref') || '').toUpperCase();
  });
  const [profile, setProfile] = useState(null);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [walletAmount, setWalletAmount] = useState('100');
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentBanner, setPaymentBanner] = useState(null); // { ok: bool, text: string } | null

  // Booking State (Shown upfront Rapido-style!)
  const [pickupQuery, setPickupQuery] = useState('Detecting GPS Pickup...');
  const [pickupCoords, setPickupCoords] = useState({ lat: 26.465, lng: 79.515 });
  const [pickupSuggestions, setPickupSuggestions] = useState([]);

  const [dropQuery, setDropQuery] = useState('');
  const [dropCoords, setDropCoords] = useState(null);
  const [dropSuggestions, setDropSuggestions] = useState([]);

  const [vehicleCat, setVehicleCat] = useState('e_rickshaw');
  const [payMethod, setPayMethod] = useState('cash');
  const [bookingType, setBookingType] = useState('ride'); // 'ride' | 'parcel'
  const [pickupLandmark, setPickupLandmark] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [parcelWeight, setParcelWeight] = useState('3');
  const [parcelDesc, setParcelDesc] = useState('');
  const [parcelPayer, setParcelPayer] = useState('sender');
  const [parcelSafeAck, setParcelSafeAck] = useState(false);
  const [parcelVehCat, setParcelVehCat] = useState('bike');
  const [activeRide, setActiveRide] = useState(null);
  const [pendingPaymentRide, setPendingPaymentRide] = useState(null);
  const [justCompletedRide, setJustCompletedRide] = useState(null);
  const [searchingSecondsLeft, setSearchingSecondsLeft] = useState(90);
  const [searchTimeoutPrompt, setSearchTimeoutPrompt] = useState(null);
  const [showActiveMap, setShowActiveMap] = useState(true);
  const [showExtrasRow, setShowExtrasRow] = useState(false);
  const [sosNotice, setSosNotice] = useState('');
  const [copyDone, setCopyDone] = useState(false);
  const [rideStars, setRideStars] = useState(5);
  const [rideReview, setRideReview] = useState('');
  const [ratingBusy, setRatingBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (refInput) localStorage.setItem('goturant_ref', refInput);
  }, [refInput]);

  useEffect(() => {
    const mapHash = () => {
      const h = (window.location.hash || '').replace(/^#/, '').toLowerCase();
      if (h === 'contact') setLegalTopic('contact');
      else if (h === 'privacy') setLegalTopic('privacy');
      else if (h === 'refund') setLegalTopic('refund');
      else if (h === 'terms') setLegalTopic('customer_terms');
      else if (h === 'about') setLegalTopic('about');
      else if (h === 'safety') setLegalTopic('safety');
    };
    mapHash();
    window.addEventListener('hashchange', mapHash);
    return () => window.removeEventListener('hashchange', mapHash);
  }, []);

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) {
      setPickupQuery('Current City Center');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPickupCoords({ lat, lng });
        let label = `Live GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          const d = await r.json();
          if (d?.display_name) {
            label = d.display_name.split(',').slice(0, 3).join(', ').trim();
          }
        } catch (_) {}
        setPickupQuery(label);
      },
      () => {
        setPickupQuery('Enter Pickup Location');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    detectGps();
  }, [detectGps]);

  const loadPublicData = useCallback(async () => {
    if (!supabase) return;
    try {
      await supabase.rpc('cleanup_stale_free_captains');
    } catch (_) {}
    const cutoffIso = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const [setRes, priceRes, placeRes, capRes, regRes, cityPriceRes] = await Promise.all([
      supabase.from('app_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('pricing_rules').select('*'),
      supabase.from('local_places').select('*'),
      supabase
        .from('captains')
        .select('id, vehicle_category, allow_lower_cab_tiers, current_lat, current_lng, last_online_at')
        .eq('kyc_status', 'approved')
        .eq('duty_status', 'free')
        .gte('last_online_at', cutoffIso),
      supabase.from('service_regions').select('*').eq('active', true),
      supabase.from('city_pricing_rules').select('*').eq('is_active', true),
    ]);
    if (setRes.data) setSettings(setRes.data);
    if (priceRes.data) setPricing(priceRes.data);
    if (placeRes.data) setLocalPlaces(placeRes.data);
    if (capRes.data) setFreeCaptains(capRes.data);
    if (regRes?.data) setServiceRegions(regRes.data);
    if (cityPriceRes?.data) setCityPricing(cityPriceRes.data);
  }, [supabase]);

  const refreshProfile = useCallback(async (profileId) => {
    if (!supabase || !profileId) return null;
    const { data } = await supabase.from('profiles').select('*').eq('id', profileId).maybeSingle();
    if (data) {
      setProfile(data);
      if (data.cod_blocked) setPayMethod('upi');
    }
    return data || null;
  }, [supabase]);

  const refreshActiveRide = useCallback(async () => {
    if (!supabase || !profile) return;
    const { data } = await supabase
      .from('rides')
      .select(
        '*, captains:captain_id(captain_code, vehicle_number, vehicle_model, profile_photo_url, rating, current_lat, current_lng, profiles:profile_id(full_name, phone))'
      )
      .eq('passenger_id', profile.id)
      .in('status', ['searching', 'accepted', 'arriving', 'started'])
      .order('created_at', { ascending: false })
      .limit(1);

    const active = data?.[0] || null;
    if (active) {
      if (active.status === 'searching') {
        const createdMs = active.created_at ? new Date(active.created_at).getTime() : Date.now();
        const elapsed = Math.max(0, Math.floor((Date.now() - createdMs) / 1000));
        if (elapsed >= 90) {
          await supabase
            .from('rides')
            .update({
              status: 'cancelled',
              cancelled_by: 'system',
              cancel_reason: 'No Captain accepted within 90 seconds',
              cancelled_at: new Date().toISOString(),
            })
            .eq('id', active.id);
          setActiveRide(null);
          setSearchingSecondsLeft(0);
          if (elapsed < 180) {
            setSearchTimeoutPrompt({
              title: 'Captains Busy Right Now',
              reason: `No ${active.vehicle_category.replace('_', '-')} Captain accepted within 90 seconds. You can retry or switch vehicles.`,
            });
          } else {
            setStatusMsg('Previous expired ride search was cleared automatically.');
          }
          return;
        }
        setSearchingSecondsLeft(Math.max(1, 90 - elapsed));
      } else {
        setSearchTimeoutPrompt(null);
      }
      setActiveRide(active);
      setPendingPaymentRide(null);
      setJustCompletedRide(null);
      return;
    }

    setActiveRide(null);
    // Check completed UPI/Wallet rides within 24h still waiting for payment (e.g. BK-8441)
    const since24h = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { data: unpaid } = await supabase
      .from('rides')
      .select(
        '*, captains:captain_id(captain_code, vehicle_number, vehicle_model, profile_photo_url, rating, current_lat, current_lng, profiles:profile_id(full_name, phone))'
      )
      .eq('passenger_id', profile.id)
      .eq('status', 'completed')
      .neq('payment_method', 'cash')
      .eq('payment_status', 'pending')
      .eq('accounting_settled', false)
      .gte('created_at', since24h)
      .order('created_at', { ascending: false })
      .limit(1);

    if (unpaid?.[0]) {
      setPendingPaymentRide(unpaid[0]);
      setJustCompletedRide(null);
      return;
    }
    setPendingPaymentRide(null);

    // Show recent completed unrated ride (last 2 hours) so rider can submit rating cleanly
    const since2h = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
    const { data: doneRecent } = await supabase
      .from('rides')
      .select('id, ride_code, final_fare, payment_method, payment_status, captain_id, passenger_rating, pickup_name, drop_name, captains:captain_id(captain_code, profiles:profile_id(full_name))')
      .eq('passenger_id', profile.id)
      .eq('status', 'completed')
      .is('passenger_rating', null)
      .gte('completed_at', since2h)
      .order('completed_at', { ascending: false })
      .limit(1);
    setJustCompletedRide(doneRecent?.[0] || null);
  }, [supabase, profile]);

  const verifyWebPaymentOrder = useCallback(async (orderRef, rideId) => {
    if (!supabase) return false;
    const ref = String(orderRef || localStorage.getItem('goturant_web_pending_order') || '').trim();
    if (!ref && !rideId) return false;
    setPaymentBusy(true);
    try {
      const res = await supabase.functions.invoke('verify-payment-order', {
        body: {
          ...(ref ? { order_ref: ref } : {}),
          ...(rideId ? { ride_id: rideId } : {}),
        },
      });
      const paid = res?.data?.paid === true;
      if (paid) {
        localStorage.removeItem('goturant_web_pending_order');
        if (profile?.id) await refreshProfile(profile.id);
        await refreshActiveRide();
        setPaymentBanner({
          ok: true,
          text: `Online payment verified (${ref || 'Order'})! Your Wallet & Ride status are updated.`,
        });
      } else {
        setPaymentBanner({
          ok: false,
          text: `Payment ${ref || ''} is not marked paid yet (${res?.data?.status || 'pending'}). If paid, tap Verify Status.`,
        });
      }
      return paid;
    } catch (_) {
      return false;
    } finally {
      setPaymentBusy(false);
    }
  }, [supabase, profile?.id, refreshProfile, refreshActiveRide]);

  const launchWebPayment = useCallback(async ({ amount, purpose, rideId }) => {
    if (!supabase || !profile) {
      setAuthModalOpen(true);
      return;
    }
    const cleanAmt = Math.round(Number(amount || 0));
    if (cleanAmt < 1 || cleanAmt > 25000) {
      setStatusMsg('Please choose a valid amount (₹1 – ₹25,000).');
      return;
    }
    setPaymentBusy(true);
    setStatusMsg('');
    try {
      const res = await supabase.functions.invoke('create-payment-order', {
        body: {
          purpose,
          amount: cleanAmt,
          profile_id: profile.id,
          ride_id: rideId || null,
          customer_name: profile.full_name || 'GoTurant User',
          customer_phone: profile.phone || '',
          customer_email: profile.email || googleUser?.email || 'support@goturant.dpdns.org',
          source: 'web',
        },
      });
      if (res?.data?.ok && res.data.payment_url) {
        if (res.data.order_ref) {
          localStorage.setItem('goturant_web_pending_order', res.data.order_ref);
        }
        window.location.href = res.data.payment_url;
        return;
      }
      const errMsg = res?.data?.error || 'Online payment is temporarily unavailable. Please try again or pay via Cash.';
      setStatusMsg(errMsg);
      setPaymentBanner({ ok: false, text: errMsg });
    } catch (_) {
      const errMsg = 'Unable to open online payment right now. Please try again.';
      setStatusMsg(errMsg);
      setPaymentBanner({ ok: false, text: errMsg });
    } finally {
      setPaymentBusy(false);
    }
  }, [supabase, profile, googleUser?.email]);

  useEffect(() => {
    loadPublicData();
    const timer = setInterval(loadPublicData, 15000);
    return () => clearInterval(timer);
  }, [loadPublicData]);

  const friendlyAuthError = useCallback((raw) => {
    const msg = String(raw || '').trim();
    const low = msg.toLowerCase();
    if (!msg) return 'Sign-in could not be completed. Please try again.';
    if (low.includes('provider') && low.includes('not enabled')) {
      return 'Google Sign-In is being activated on the server. Please try again shortly.';
    }
    if (low.includes('access_denied') || low.includes('cancel')) {
      return 'Google Sign-In was cancelled.';
    }
    return msg;
  }, []);

  const syncGoogleUser = useCallback(
    async (user) => {
      if (!supabase || !user?.email) return;
      const rawEmail = String(user.email || '').trim();
      const lowerEmail = rawEmail.toLowerCase();
      if (!lowerEmail) return;
      const gName = String(user.user_metadata?.full_name || user.user_metadata?.name || '').trim();
      setGoogleUser({ email: lowerEmail, name: gName });
      setFullNameInput((prev) => prev || gName);

      const variants = [...new Set([lowerEmail, rawEmail].filter(Boolean))];
      const { data: existing } = await supabase
        .from('profiles')
        .select('*')
        .in('email', variants)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (existing && String(existing.phone || '').trim().length >= 10) {
        setProfile(existing);
        if (existing.cod_blocked) setPayMethod('upi');
        setNeedsGooglePhone(false);
        setAuthModalOpen(false);
        setOtpSent(false);
        setOtpCode('');
        setStatusMsg('');
      } else {
        setProfile(null);
        setNeedsGooglePhone(true);
        setAuthModalOpen(true);
      }
    },
    [supabase]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    const authErr = params.get('error_description') || params.get('error') || hashParams.get('error_description') || hashParams.get('error');
    if (authErr) {
      setStatusMsg(friendlyAuthError(authErr));
      setAuthModalOpen(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const payDone = params.get('payment_done') === '1';
    const doneRef = params.get('order_ref') || '';
    const doneStatus = params.get('status') || '';
    if (payDone) {
      window.history.replaceState({}, document.title, window.location.pathname);
      if (doneRef) {
        localStorage.setItem('goturant_web_pending_order', doneRef);
        verifyWebPaymentOrder(doneRef);
      } else {
        setPaymentBanner({
          ok: doneStatus === 'success' || doneStatus === 'paid',
          text: doneStatus === 'success' ? 'Payment completed! Checking order...' : 'Payment was cancelled or pending.',
        });
      }
    }

    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        syncGoogleUser(session.user);
      } else {
        localStorage.removeItem('goturant_web_phone');
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        syncGoogleUser(session.user);
      } else {
        setProfile(null);
        setGoogleUser(null);
      }
    });
    return () => subscription.unsubscribe();
  }, [supabase, syncGoogleUser, friendlyAuthError, verifyWebPaymentOrder]);

  useEffect(() => {
    const pendingRef = localStorage.getItem('goturant_web_pending_order');
    if (profile?.id && pendingRef) {
      verifyWebPaymentOrder(pendingRef);
    }
  }, [profile?.id, verifyWebPaymentOrder]);

  useEffect(() => {
    if (!supabase || !profile) return;
    refreshActiveRide();
    const t = setInterval(refreshActiveRide, 4000);
    return () => clearInterval(t);
  }, [supabase, profile, refreshActiveRide]);

  const searchPlaces = async (q, setList) => {
    const clean = q.trim().toLowerCase();
    if (clean.length < 2) {
      setList([]);
      return;
    }
    const matches = localPlaces
      .filter((lp) => lp.name.toLowerCase().includes(clean) || lp.area.toLowerCase().includes(clean))
      .map((lp) => ({
        name: lp.name,
        area: `${lp.area}, ${lp.city}`,
        lat: lp.lat,
        lng: lp.lng,
        distKm: haversineKm(pickupCoords, { lat: lp.lat, lng: lp.lng }),
      }));

    if (matches.length < 4 && supabase && settings.mappls_enabled) {
      try {
        const res = await supabase.functions.invoke('mappls-proxy', {
          body: { action: 'autosuggest', query: q, lat: pickupCoords.lat, lng: pickupCoords.lng },
        });
        if (res?.data?.ok && Array.isArray(res.data.results)) {
          for (const item of res.data.results.slice(0, 6)) {
            let lat = Number(item.latitude || item.lat || 0);
            let lng = Number(item.longitude || item.lng || 0);
            if ((!lat || !lng) && item.eLoc) {
              try {
                const det = await supabase.functions.invoke('mappls-proxy', {
                  body: { action: 'eloc', eloc: item.eLoc },
                });
                lat = Number(det?.data?.data?.latitude || 0);
                lng = Number(det?.data?.data?.longitude || 0);
              } catch (_) {}
            }
            if (lat && lng) {
              matches.push({
                name: item.placeName || item.placeAddress || q,
                area: `${item.placeAddress || ''} (Mappls)`.trim(),
                lat,
                lng,
                distKm: haversineKm(pickupCoords, { lat, lng }),
              });
            }
          }
        }
      } catch (_) {}
    }

    if (/^\d{6}$/.test(clean)) {
      try {
        const pRes = await fetch(`https://api.postalpincode.in/pincode/${clean}`);
        const pData = await pRes.json();
        const row = Array.isArray(pData) ? pData[0] : null;
        if (row?.Status === 'Success' && Array.isArray(row.PostOffice) && row.PostOffice.length > 0) {
          const firstPo = row.PostOffice[0];
          const nRes = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${firstPo.District}, ${firstPo.State}, India`)}&format=jsonv2&countrycodes=in&limit=2`
          );
          const nArr = await nRes.json();
          if (Array.isArray(nArr) && nArr[0]) {
            const center = { lat: Number(nArr[0].lat), lng: Number(nArr[0].lon) };
            const villages = row.PostOffice.slice(0, 5).map((p) => p.Name).join(', ');
            matches.push({
              name: `PIN ${clean} • ${firstPo.District}`,
              area: `${villages} (${firstPo.State})`,
              lat: center.lat,
              lng: center.lng,
              distKm: haversineKm(pickupCoords, center),
            });
          }
        }
      } catch (_) {}
    }

    if (matches.length < 4) {
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${pickupCoords.lat}&lon=${pickupCoords.lng}&limit=6`
        );
        const data = await res.json();
        for (const f of data.features || []) {
          const [lng, lat] = f.geometry?.coordinates || [];
          const nm = f.properties?.name || f.properties?.street || q;
          const area = [
            f.properties?.suburb,
            f.properties?.city || f.properties?.village,
            f.properties?.state,
          ]
            .filter(Boolean)
            .join(', ');
          if (lat && lng) {
            matches.push({
              name: nm,
              area,
              lat,
              lng,
              distKm: haversineKm(pickupCoords, { lat, lng }),
            });
          }
        }
      } catch (_) {}
    }

    if (matches.length < 2) {
      try {
        const nRes = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&countrycodes=in&limit=5`
        );
        const nArr = await nRes.json();
        for (const item of Array.isArray(nArr) ? nArr : []) {
          const lat = Number(item.lat);
          const lng = Number(item.lon);
          if (lat && lng) {
            const disp = String(item.display_name || q);
            matches.push({
              name: disp.split(',')[0].trim() || q,
              area: disp,
              lat,
              lng,
              distKm: haversineKm(pickupCoords, { lat, lng }),
            });
          }
        }
      } catch (_) {}
    }
    matches.sort((a, b) => (a.distKm || 0) - (b.distKm || 0));
    setList(matches.slice(0, 8));
  };

  const distanceKm = dropCoords ? haversineKm(pickupCoords, dropCoords) : 0;

  const isVehicleDistanceAllowed = (catKey) => {
    if (!dropCoords) return true;
    const rule = pricing.find((p) => p.vehicle_category === catKey);
    const defaultMax = { e_rickshaw: 15, bike: 40, auto: 50, cab_non_ac: 600, cab: 600, cab_suv: 800 }[catKey] ?? 50;
    const maxTrip = Number(rule?.max_trip_distance_km ?? defaultMax);
    return distanceKm <= maxTrip;
  };

  const isCaptainEligibleForCategory = (capCat, rideCat, allowLower = true) => {
    if (capCat === rideCat) return true;
    if (!allowLower) return false;
    if (capCat === 'cab' && rideCat === 'cab_non_ac') return true;
    if (capCat === 'cab_suv' && (rideCat === 'cab' || rideCat === 'cab_non_ac')) return true;
    return false;
  };

  const countNearbyFreeCaptains = (catKey) => {
    const rule = pricing.find((p) => p.vehicle_category === catKey);
    const defaultRad = { e_rickshaw: 3, bike: 4, auto: 5, cab_non_ac: 10, cab: 10, cab_suv: 12 }[catKey] ?? 5;
    const radius = Number(rule?.max_pickup_radius_km ?? defaultRad);
    return freeCaptains.filter((c) => {
      if (!isCaptainEligibleForCategory(c.vehicle_category, catKey, c.allow_lower_cab_tiers !== false)) return false;
      if (!c.current_lat || !c.current_lng) return true;
      return haversineKm(pickupCoords, { lat: c.current_lat, lng: c.current_lng }) <= radius;
    }).length;
  };

  const activeServiceKeys =
    bookingType === 'parcel'
      ? ['bike', 'auto', 'e_rickshaw']
      : ['e_rickshaw', 'auto', 'bike', 'cab_non_ac', 'cab', 'cab_suv'];

  const isServiceAvailableNearby = activeServiceKeys.some(
    (k) => isVehicleDistanceAllowed(k) && countNearbyFreeCaptains(k) > 0
  );

  // Smooth 1s countdown & sequential re-dispatch while Web ride is searching
  useEffect(() => {
    if (!activeRide || activeRide.status !== 'searching') return undefined;
    const t = setInterval(() => {
      setSearchingSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if ([70, 50, 30, 10].includes(next) && supabase && activeRide?.id) {
          supabase.rpc('dispatch_assign_next_captain', { p_ride_id: activeRide.id }).catch(() => {});
        }
        if (next === 0) {
          refreshActiveRide();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeRide?.id, activeRide?.status, supabase, refreshActiveRide]);

  const isNightChargeActive = () => {
    if (!settings?.night_charge_enabled || Number(settings?.night_extra_percent || 0) <= 0) return false;
    const istHour = new Date(Date.now() + 5.5 * 3600 * 1000).getUTCHours();
    const s = Number(settings?.night_start_hour ?? 23);
    const e = Number(settings?.night_end_hour ?? 5);
    if (s === e) return true;
    return s < e ? istHour >= s && istHour < e : istHour >= s || istHour < e;
  };

  const effectiveRuleFor = (catKey) => {
    const globalRule = pricing.find((p) => p.vehicle_category === catKey);
    if (!globalRule) return null;
    const hay = `${pickupQuery || ''} ${profile?.city || ''} ${profile?.district || ''}`.toLowerCase();
    let matched = null;
    for (const cp of cityPricing || []) {
      if (cp.vehicle_category !== catKey) continue;
      const cCity = String(cp.city || '').trim().toLowerCase();
      const cDist = String(cp.district || '').trim().toLowerCase();
      if (cCity && hay.includes(cCity)) {
        matched = cp;
        break;
      }
      if (!matched && cDist && hay.includes(cDist)) matched = cp;
    }
    if (!matched) return globalRule;
    return {
      ...globalRule,
      base_fare: matched.base_fare ?? globalRule.base_fare,
      per_km_rate: matched.per_km_rate ?? globalRule.per_km_rate,
      platform_fee: matched.platform_fee ?? globalRule.platform_fee,
      commission_percent: matched.commission_percent ?? globalRule.commission_percent,
    };
  };

  const estimateFareWithBreakdown = (catKey, forceParcel) => {
    if (!dropCoords) return { fare: 0, nightFare: 0 };
    const rule = effectiveRuleFor(catKey);
    if (!rule) return { fare: 0, nightFare: 0 };
    const isParcel = typeof forceParcel === 'boolean' ? forceParcel : bookingType === 'parcel';
    const base = isParcel ? Number(rule.parcel_base_fare ?? 20) : Number(rule.base_fare);
    const perKm = isParcel ? Number(rule.parcel_per_km ?? 8) : Number(rule.per_km_rate);
    const surgeOn = Boolean(settings.surge_enabled);
    const mult = surgeOn
      ? Math.min(Number(rule.surge_multiplier || 1), Number(settings.max_surge_multiplier || 1.5))
      : 1.0;
    const raw = (base + distanceKm * perKm) * mult + Number(rule.platform_fee || 0);
    const nightFare = isNightChargeActive()
      ? Math.round((raw * Number(settings.night_extra_percent || 0)) / 100)
      : 0;
    return { fare: Math.max(10, Math.round(raw) + nightFare), nightFare };
  };

  const estimateFare = (catKey, forceParcel) => estimateFareWithBreakdown(catKey, forceParcel).fare;

  const openInstalledApp = () => {
    const passengerLink = settings.passenger_play_store_url || settings.passenger_apk_url || '#download-section';
    const now = Date.now();
    window.location.href = `goturant://book${refInput ? `?ref=${refInput}` : ''}`;
    setTimeout(() => {
      if (Date.now() - now < 2200) {
        if (passengerLink.startsWith('#')) {
          document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.open(passengerLink, '_blank', 'noopener');
        }
      }
    }, 1300);
  };

  const findRegionBan = (coords, label) => {
    const cleanLabel = String(label || '').toLowerCase();
    for (const r of serviceRegions || []) {
      if (r.active === false || r.is_allowed !== false) continue;
      if (r.applies_to === 'captain') continue;
      let matched = false;
      if (r.lat != null && r.lng != null && r.radius_km != null && coords) {
        if (haversineKm(coords, { lat: Number(r.lat), lng: Number(r.lng) }) <= Number(r.radius_km)) {
          matched = true;
        }
      }
      const tokens = [r.pincode, r.village_area, r.city, r.district, r.state]
        .map((x) => String(x || '').trim().toLowerCase())
        .filter((x) => x.length >= 3);
      if (!matched && tokens.some((t) => cleanLabel.includes(t))) {
        matched = true;
      }
      if (matched) {
        return r.ban_reason || 'Service temporarily suspended in this location.';
      }
    }
    return null;
  };

  const activeRegionBan =
    findRegionBan(pickupCoords, pickupQuery) ||
    (dropCoords ? findRegionBan(dropCoords, dropQuery) : null);

  const handleBookRideClick = async () => {
    setStatusMsg('');
    setSearchTimeoutPrompt(null);
    if (activeRegionBan) {
      setStatusMsg(`Service restricted in this area: ${activeRegionBan}`);
      return;
    }
    if (!dropCoords) {
      setStatusMsg('Please search and choose your Drop location first.');
      return;
    }
    if (!profile) {
      setAuthModalOpen(true);
      return;
    }
    if (!supabase) {
      setStatusMsg('Backend is not connected.');
      return;
    }
    const chosenCat = bookingType === 'parcel' ? parcelVehCat : vehicleCat;
    if (!isVehicleDistanceAllowed(chosenCat)) {
      const rule = pricing.find((p) => p.vehicle_category === chosenCat);
      setStatusMsg(
        `Trip distance (${distanceKm} km) exceeds max limit (${rule?.max_trip_distance_km || 50} km) for ${chosenCat.replace('_', '-')}. Please choose Cab AC or Cab SUV for longer trips.`
      );
      return;
    }
    if (bookingType === 'parcel') {
      if (!['bike', 'auto', 'e_rickshaw'].includes(chosenCat)) {
        setStatusMsg('Parcel Delivery supports Bike (<=5 kg), Auto (<=25 kg), or E-Rickshaw (<=50 kg).');
        return;
      }
      if (!receiverName.trim() || receiverPhone.replace(/\D/g, '').length < 10) {
        setStatusMsg('Enter Receiver Name and 10-digit Phone for Parcel Delivery.');
        return;
      }
      if (!parcelSafeAck) {
        setStatusMsg('Please confirm the parcel does not contain illegal/prohibited items.');
        return;
      }
    }
    if (profile?.cod_blocked && payMethod === 'cash') {
      setStatusMsg('Cash (COD) is restricted on your account. Please select UPI / Wallet.');
      setPayMethod('upi');
      return;
    }
    const freeCount = countNearbyFreeCaptains(chosenCat);
    if (freeCount === 0) {
      setStatusMsg(
        `No free ${chosenCat.replace('_', '-')} Captain within pickup radius right now. Choose another available vehicle or retry shortly.`
      );
      return;
    }
    const { fare, nightFare } = estimateFareWithBreakdown(chosenCat);
    const rule = effectiveRuleFor(chosenCat);
    if (payMethod === 'wallet' && Number(profile.wallet_balance || 0) < fare) {
      setStatusMsg(`Insufficient Wallet balance (₹${profile.wallet_balance || 0}). Add money or choose Cash / UPI.`);
      return;
    }
    const commission = Math.round((fare * (rule?.commission_percent || 12)) / 100);
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const dropOtp = String(Math.floor(1000 + Math.random() * 9000));
    const rideCode = `${bookingType === 'parcel' ? 'GP' : 'BK'}-${Math.floor(1000 + Math.random() * 8999)}`;
    const surgeApplied = Boolean(settings.surge_enabled)
      ? Math.min(Number(rule?.surge_multiplier || 1), Number(settings.max_surge_multiplier || 1.5))
      : 1.0;

    const { data: inserted, error } = await supabase
      .from('rides')
      .insert({
        ride_code: rideCode,
        booking_type: bookingType,
        passenger_id: profile.id,
        vehicle_category: chosenCat,
        pickup_name: pickupQuery,
        pickup_landmark: pickupLandmark.trim(),
        pickup_lat: pickupCoords.lat,
        pickup_lng: pickupCoords.lng,
        drop_name: dropQuery,
        drop_lat: dropCoords.lat,
        drop_lng: dropCoords.lng,
        distance_km: distanceKm,
        estimated_fare: Math.max(10, fare - nightFare),
        night_fare: nightFare,
        final_fare: fare,
        surge_multiplier: surgeApplied,
        commission_amount: commission,
        payment_method: payMethod,
        payment_status: 'pending',
        otp,
        drop_otp: dropOtp,
        is_scheduled: isScheduled && Boolean(scheduledAt),
        scheduled_for: isScheduled && scheduledAt ? new Date(scheduledAt).toISOString() : null,
        sender_name: profile.full_name || '',
        sender_phone: profile.phone || '',
        receiver_name: bookingType === 'parcel' ? receiverName.trim() : '',
        receiver_phone: bookingType === 'parcel' ? `+91${receiverPhone.replace(/\D/g, '').slice(-10)}` : '',
        parcel_weight_kg: bookingType === 'parcel' ? Number(parcelWeight || 0) : 0,
        parcel_description: bookingType === 'parcel' ? parcelDesc.trim() : '',
        parcel_payer: bookingType === 'parcel' ? parcelPayer : 'sender',
        status: 'searching',
      })
      .select()
      .single();

    if (error) setStatusMsg(`Booking failed: ${error.message}`);
    else {
      if (inserted?.id) {
        try {
          await supabase.rpc('dispatch_assign_next_captain', { p_ride_id: inserted.id });
        } catch (_) {}
      }
      setSearchingSecondsLeft(90);
      await refreshActiveRide();
      setStatusMsg('');
    }
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) return setStatusMsg('Service is temporarily unavailable.');
    setGoogleSigningIn(true);
    setStatusMsg('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error) {
        setStatusMsg(friendlyAuthError(error.message));
      }
    } catch (err) {
      setStatusMsg(friendlyAuthError(err?.message));
    } finally {
      setGoogleSigningIn(false);
    }
  };

  const handleSwitchGoogleAccount = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (_) {}
    }
    localStorage.removeItem('goturant_web_phone');
    setGoogleUser(null);
    setNeedsGooglePhone(false);
    setPhoneInput('');
    setOtpSent(false);
    setOtpCode('');
    setStatusMsg('');
  };

  const linkVerifiedGooglePhone = async ({ formatted, cleanName, cleanRef }) => {
    const { data: existing, error: fetchErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('phone', formatted)
      .maybeSingle();

    if (fetchErr) {
      setStatusMsg('Could not verify your mobile profile. Please try again.');
      return false;
    }

    let prof = existing;
    if (existing) {
      const existingEmail = String(existing.email || '').trim().toLowerCase();
      if (existingEmail && existingEmail !== googleUser.email) {
        setStatusMsg(
          'This mobile number is already linked to another Google account. Please switch your Google account.'
        );
        return false;
      }
      const patch = { email: googleUser.email };
      if (!String(existing.full_name || '').trim() && cleanName) {
        patch.full_name = cleanName;
      }
      patch.onboarding_stage = 'profile_done';
      const { data: updated, error: updErr } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', existing.id)
        .select()
        .single();
      if (updErr) {
        setStatusMsg('Could not link your account right now. Please try again.');
        return false;
      }
      prof = updated;
    } else {
      const code = `GT${Math.floor(1000 + Math.random() * 8999)}`;
      const { data: inserted, error: insErr } = await supabase
        .from('profiles')
        .insert({
          phone: formatted,
          email: googleUser.email,
          full_name: cleanName,
          role: 'passenger',
          referral_code: code,
          referred_by_code: cleanRef,
          onboarding_stage: 'profile_done',
        })
        .select()
        .single();
      if (insErr) {
        setStatusMsg('Could not create your profile right now. Please try again.');
        return false;
      }
      prof = inserted;
    }

    setProfile(prof);
    if (prof.cod_blocked) setPayMethod('upi');
    setNeedsGooglePhone(false);
    setOtpSent(false);
    setOtpCode('');
    setAuthModalOpen(false);
    setStatusMsg('');
    return true;
  };

  const handleSendPhoneOtp = async (e) => {
    e.preventDefault();
    if (!supabase || !googleUser?.email) return setStatusMsg('Please sign in with Google first.');
    const cleanName = fullNameInput.trim() || googleUser.name || '';
    if (cleanName.length < 2) return setStatusMsg('Please enter your Full Name.');
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length !== 10) return setStatusMsg('Enter a valid 10-digit mobile number.');
    const formatted = `+91${digits}`;
    const cleanRef = refInput.trim().toUpperCase();

    setGoogleSigningIn(true);
    setStatusMsg('');
    try {
      const { data: chk, error: chkErr } = await supabase.rpc('check_phone_registration', {
        p_phone: formatted,
        p_email: googleUser.email,
      });
      if (chkErr) {
        setStatusMsg('Could not check mobile registration. Please try again.');
        return;
      }
      if (chk?.exists && chk?.has_email && !chk?.same_email) {
        setStatusMsg(
          'This mobile number is already registered with another Google account. Use a different mobile number or switch Google account.'
        );
        return;
      }

      const res = await supabase.functions.invoke('send-otp', {
        body: { phone: formatted, channel: otpChannel },
      });
      const resData = res?.data || {};
      if (res.error || resData.ok === false) {
        const rawErr = String(resData.error || res.error?.message || '').trim();
        const lowErr = rawErr.toLowerCase();
        // When server SMS/WhatsApp OTP is paused to save cost, finish via verified Google OAuth + duplicate check
        if (
          lowErr.includes('paused') ||
          lowErr.includes('unavailable') ||
          lowErr.includes('not configured') ||
          res.error
        ) {
          if (chk?.exists && chk?.has_email && !chk?.same_email) {
            setStatusMsg('This mobile number belongs to another Google account.');
            return;
          }
          await linkVerifiedGooglePhone({ formatted, cleanName, cleanRef });
          return;
        }
        setStatusMsg(rawErr || 'Unable to send OTP right now. Please try again.');
        return;
      }
      setOtpSent(true);
      setOtpCode('');
      setStatusMsg(`6-digit OTP sent via ${otpChannel === 'whatsapp' ? 'WhatsApp' : 'SMS'} to ${formatted}.`);
    } finally {
      setGoogleSigningIn(false);
    }
  };

  const handleCompleteGooglePhone = async (e) => {
    e.preventDefault();
    if (!supabase || !googleUser?.email) return setStatusMsg('Please sign in with Google first.');
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length !== 10) return setStatusMsg('Enter a valid 10-digit mobile number.');
    if (!otpSent || otpCode.trim().length !== 6) {
      return setStatusMsg('Please request and enter the 6-digit OTP first.');
    }
    const formatted = `+91${digits}`;
    const cleanName = fullNameInput.trim() || googleUser.name || '';
    const cleanRef = refInput.trim().toUpperCase();

    setGoogleSigningIn(true);
    setStatusMsg('');
    try {
      const vRes = await supabase.functions.invoke('verify-otp', {
        body: { phone: formatted, code: otpCode.trim() },
      });
      if (vRes.error || vRes?.data?.ok !== true) {
        setStatusMsg(vRes?.data?.error || 'Invalid or expired 6-digit OTP. Please try again.');
        return;
      }
      await linkVerifiedGooglePhone({ formatted, cleanName, cleanRef });
    } finally {
      setGoogleSigningIn(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!supabase) return setFeedbackMsg('Feedback service unavailable.');
    const comment = feedbackText.trim();
    if (!comment) return setFeedbackMsg('Please write your feedback before submitting.');
    const cleanPhone = feedbackPhone.replace(/\D/g, '').slice(-10);
    const { error } = await supabase.from('support_tickets').insert({
      profile_id: profile?.id || null,
      user_phone: cleanPhone ? `+91${cleanPhone}` : (profile?.phone || 'Web Guest'),
      user_role: 'passenger',
      topic: `Web Feedback (${feedbackStars}/5 ★)`,
      description: comment,
      source_screen: 'goturant_web_feedback',
      status: 'open',
    });
    if (error) {
      setFeedbackMsg('Could not submit feedback right now. Please try again.');
    } else {
      setFeedbackText('');
      setFeedbackMsg('Thank you! Your feedback was received by GoTurant.');
    }
  };

  const handleCancelRide = async () => {
    if (!supabase || !activeRide) return;
    await supabase.from('rides').update({ status: 'cancelled' }).eq('id', activeRide.id);
    if (activeRide.captain_id) {
      await supabase.from('captains').update({ duty_status: 'free' }).eq('id', activeRide.captain_id);
    }
    setActiveRide(null);
    refreshActiveRide();
  };

  const handleConfirmAcceptedRide = async () => {
    if (!supabase || !activeRide) return;
    await supabase.from('rides').update({ passenger_confirmed: true }).eq('id', activeRide.id);
    refreshActiveRide();
  };

  const handleWebSos = async (targetRide) => {
    if (!supabase || !profile) return setAuthModalOpen(true);
    const lat = Number(targetRide?.pickup_lat || pickupCoords.lat);
    const lng = Number(targetRide?.pickup_lng || pickupCoords.lng);
    try {
      await supabase.from('sos_alerts').insert({
        ride_id: targetRide?.id || null,
        triggered_by_phone: profile.phone || 'Web User',
        triggered_by_role: 'passenger',
        lat,
        lng,
        status: 'active',
      });
      if (targetRide?.id) {
        await supabase.from('rides').update({ sos_triggered: true }).eq('id', targetRide.id);
      }
      setSosNotice('SOS Alert sent to Office Admin! Emergency Helplines: Police 112 • Ambulance 108');
    } catch (_) {
      setSosNotice('Emergency Helplines: Call Police 112 or Ambulance 108 immediately.');
    }
  };

  const handleCopyShareLink = async (rideObj) => {
    const capLat = rideObj?.captains?.current_lat || rideObj?.pickup_lat || pickupCoords.lat;
    const capLng = rideObj?.captains?.current_lng || rideObj?.pickup_lng || pickupCoords.lng;
    const shareUrl = `https://goturantbike.dpdns.org/?ride=${encodeURIComponent(rideObj?.ride_code || '')}`;
    const text = `GoTurant Live Ride (${rideObj?.ride_code || ''})\nPickup: ${rideObj?.pickup_name || pickupQuery}\nDrop: ${rideObj?.drop_name || dropQuery}\nLocation: https://maps.google.com/?q=${capLat},${capLng}\nTrack: ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      // ignore clipboard fallback
    }
    setCopyDone(true);
    setTimeout(() => setCopyDone(false), 2500);
  };

  const handleSubmitRideRating = async (rideObj) => {
    if (!supabase || !rideObj?.id) return;
    setRatingBusy(true);
    try {
      await supabase
        .from('rides')
        .update({
          passenger_rating: rideStars,
          passenger_review: rideReview.trim(),
        })
        .eq('id', rideObj.id);
      if (rideObj.captain_id) {
        const { data: cap } = await supabase
          .from('captains')
          .select('rating, rating_count')
          .eq('id', rideObj.captain_id)
          .maybeSingle();
        if (cap) {
          const oldR = Number(cap.rating ?? 4.8);
          const cnt = Number(cap.rating_count ?? 1);
          const nextCnt = cnt + 1;
          const nextR = Number(((oldR * cnt + rideStars) / nextCnt).toFixed(1));
          await supabase.from('captains').update({ rating: nextR, rating_count: nextCnt }).eq('id', rideObj.captain_id);
        }
      }
      setJustCompletedRide(null);
      setRideReview('');
      setPaymentBanner({ ok: true, text: 'Thank you for rating your GoTurant Captain!' });
      refreshActiveRide();
    } finally {
      setRatingBusy(false);
    }
  };

  const handleSwapLocations = () => {
    if (!dropCoords) return;
    const oldPCoords = pickupCoords;
    const oldPQuery = pickupQuery;
    setPickupCoords(dropCoords);
    setPickupQuery(dropQuery);
    setDropCoords(oldPCoords);
    setDropQuery(oldPQuery);
  };

  const handlePickMapPoint = useCallback(async (mode, coords) => {
    let label = `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${coords.lat}&lon=${coords.lng}&format=json`
      );
      const d = await r.json();
      if (d?.display_name) {
        label = d.display_name.split(',').slice(0, 3).join(', ').trim();
      }
    } catch (_) {}
    if (mode === 'pickup') {
      setPickupCoords(coords);
      setPickupQuery(label);
      setPickupSuggestions([]);
    } else {
      setDropCoords(coords);
      setDropQuery(label);
      setDropSuggestions([]);
    }
  }, []);

  const handleWebLogout = async () => {
    if (!window.confirm('Logout of GoTurant Web?')) return;
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (_) {}
    }
    localStorage.removeItem('goturant_web_phone');
    localStorage.removeItem('goturant_web_pending_order');
    setProfile(null);
    setGoogleUser(null);
    setNeedsGooglePhone(false);
    setOtpSent(false);
    setOtpCode('');
    setActiveRide(null);
  };

  const passengerApkOrStore =
    settings.passenger_play_store_url ||
    settings.passenger_apk_url ||
    'https://github.com/Charul89/goturant-passenger/actions';
  const passengerAppleOrWeb = settings.passenger_app_store_url || '#hero-booking';
  const captainApkOrStore =
    settings.captain_play_store_url ||
    settings.captain_apk_url ||
    'https://github.com/Charul89/goturant-captain/actions';

  const contactInfo = {
    email: settings.support_email || 'support@goturant.dpdns.org',
    phone: settings.support_phone || '+919236780472',
    address: settings.office_address || 'Faridapur, Kasolar, Kanpur Dehat, 209715, Uttar Pradesh',
  };

  return (
    <div>
      {/* Clean White Sticky Navbar (Exact Rapido Layout) */}
      <header className="site-header">
        <div className="header-inner">
          <a href="#hero-booking" className="brand-oval">
            GoTurant
          </a>

          <nav className="nav-desktop">
            <button className="nav-link-btn" onClick={() => setLegalTopic('about')}>
              About Us
            </button>
            <button className="nav-link-btn" onClick={() => setLegalTopic('safety')}>
              Safety
            </button>
            <button
              className="nav-link-btn"
              onClick={() => document.getElementById('captain-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Earn as Captain
            </button>
            <button className="nav-link-btn" onClick={() => setLegalTopic('contact')}>
              Contact Us
            </button>
            <button
              className="nav-link-btn"
              onClick={() => {
                setFeedbackMsg('');
                setFeedbackModalOpen(true);
              }}
            >
              Feedback
            </button>
          </nav>

          <div className="header-actions">
            <button className="nav-link-btn" onClick={openInstalledApp}>
              <Smartphone size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Download App
            </button>
            <button className="hamburger-btn" aria-label="Menu" onClick={() => setDrawerOpen(true)}>
              <Menu size={26} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu (Exact Rapido Screenshot 8) */}
      {drawerOpen && (
        <div className="mobile-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <span className="brand-oval">GoTurant</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button className="nav-link-btn" onClick={openInstalledApp}>Download App</button>
              <button className="hamburger-btn" onClick={() => setDrawerOpen(false)}>
                <X size={26} />
              </button>
            </div>
          </div>
          <button
            className="drawer-row active"
            onClick={() => {
              setDrawerOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Home
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('about'); }}>
            About Us
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('safety'); }}>
            Safety
          </button>
          <button
            className="drawer-row"
            onClick={() => {
              setDrawerOpen(false);
              document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Our Services
          </button>
          <button
            className="drawer-row"
            onClick={() => {
              setDrawerOpen(false);
              document.getElementById('captain-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Become a Captain
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('privacy'); }}>
            Privacy Policy
          </button>
          <button className="drawer-row" onClick={() => { setDrawerOpen(false); setLegalTopic('contact'); }}>
            Contact Us
          </button>
          <button
            className="drawer-row"
            onClick={() => {
              setDrawerOpen(false);
              setFeedbackMsg('');
              setFeedbackModalOpen(true);
            }}
          >
            Share Feedback
          </button>
          {profile ? (
            <button className="drawer-row" onClick={() => { setDrawerOpen(false); handleWebLogout(); }}>
              Logout ({profile.phone})
            </button>
          ) : (
            <button className="drawer-row" onClick={() => { setDrawerOpen(false); setAuthModalOpen(true); }}>
              Sign in with Google
            </button>
          )}
          <button
            onClick={() => {
              setDrawerOpen(false);
              document.getElementById('download-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            style={{
              marginTop: 24,
              background: '#111827',
              color: '#ffffff',
              border: 'none',
              borderRadius: 999,
              padding: '15px',
              fontWeight: 800,
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            Download App
          </button>
        </div>
      )}

      {/* Hero / Interactive 4-Step Booking Section (Exact Rapido Web Flow) */}
      <section className="hero-section" id="hero-booking">
        {(() => {
          const focusedRide = activeRide || pendingPaymentRide;
          const isTripScreen = Boolean(focusedRide || justCompletedRide || searchTimeoutPrompt);
          const selectedMeta =
            SERVICES_META.find((m) => m.key === (bookingType === 'parcel' ? parcelVehCat : vehicleCat)) ||
            SERVICES_META[0];
          const chosenCat = bookingType === 'parcel' ? parcelVehCat : vehicleCat;
          const chosenFare = dropCoords ? estimateFare(chosenCat) : 0;

          if (!isTripScreen && webStep === 'hero') {
            return (
              <div className="container hero-grid">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#1b4388', letterSpacing: 0.6 }}>
                      GOTURANT • FAST LOCAL RIDES
                    </span>
                    {profile ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setStatusMsg('');
                            setWalletModalOpen(true);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            background: '#dcfce7',
                            color: '#166534',
                            border: '1px solid #86efac',
                            borderRadius: 999,
                            padding: '4px 10px',
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          <Wallet size={12} /> ₹{profile.wallet_balance || 0} <Plus size={12} />
                        </button>
                        <button
                          onClick={handleWebLogout}
                          style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                        >
                          <LogOut size={13} style={{ verticalAlign: 'middle' }} /> Logout
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAuthModalOpen(true)}
                        style={{ background: 'none', border: 'none', color: '#111827', fontWeight: 800, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Sign in with Google
                      </button>
                    )}
                  </div>

                  {paymentBanner && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 12,
                        marginBottom: 12,
                        fontSize: 12.5,
                        fontWeight: 800,
                        background: paymentBanner.ok ? '#dcfce7' : '#fef3c7',
                        color: paymentBanner.ok ? '#166534' : '#92400e',
                        border: `1px solid ${paymentBanner.ok ? '#16a34a' : '#f59e0b'}`,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {paymentBanner.ok ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                        {paymentBanner.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPaymentBanner(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}

                  <h1 className="hero-title">India&apos;s Fast Ride-hailing App</h1>
                  <p className="hero-subtitle">Quick, Affordable rides at your doorstep</p>

                  <div className="location-field">
                    <MapPin size={19} color="#111827" />
                    <input
                      className="location-input"
                      value={pickupQuery}
                      onChange={(e) => {
                        setPickupQuery(e.target.value);
                        searchPlaces(e.target.value, setPickupSuggestions);
                      }}
                      placeholder="Enter Pickup Location"
                    />
                    <button
                      type="button"
                      onClick={detectGps}
                      title="Detect Current GPS"
                      style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer' }}
                    >
                      <Crosshair size={16} color="#16a34a" />
                    </button>
                  </div>
                  {pickupSuggestions.length > 0 && (
                    <div className="suggestions-box">
                      {pickupSuggestions.map((s, idx) => (
                        <div
                          key={idx}
                          className="suggestion-row"
                          onClick={() => {
                            setPickupQuery(s.name);
                            setPickupCoords({ lat: s.lat, lng: s.lng });
                            setPickupSuggestions([]);
                          }}
                        >
                          <strong>{s.name}</strong> <span style={{ color: '#6b7280' }}>{s.area}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="location-field">
                    <Target size={19} color="#111827" />
                    <input
                      className="location-input"
                      value={dropQuery}
                      onChange={(e) => {
                        setDropQuery(e.target.value);
                        setDropCoords(null);
                        searchPlaces(e.target.value, setDropSuggestions);
                      }}
                      placeholder="Enter Drop Location"
                    />
                  </div>
                  {dropSuggestions.length > 0 && (
                    <div className="suggestions-box">
                      {dropSuggestions.map((s, idx) => (
                        <div
                          key={idx}
                          className="suggestion-row"
                          onClick={() => {
                            setDropQuery(s.name);
                            setDropCoords({ lat: s.lat, lng: s.lng });
                            setDropSuggestions([]);
                            setStatusMsg('');
                            setWebStep('book');
                          }}
                        >
                          <strong>{s.name}</strong> <span style={{ color: '#6b7280' }}>{s.area}</span>
                          {s.distKm > 80 && (
                            <span style={{ marginLeft: 6, fontSize: 11, color: '#dc2626', fontWeight: 800 }}>
                              <AlertTriangle size={11} style={{ verticalAlign: 'middle' }} /> {s.distKm} km away!
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {statusMsg && (
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>{statusMsg}</p>
                  )}

                  <button
                    type="button"
                    className="btn-yellow-block"
                    onClick={() => {
                      setStatusMsg('');
                      setWebStep('book');
                    }}
                  >
                    Book Ride
                  </button>
                </div>

                <div className="hero-curved-art">
                  <img src="./images/hero_trio.jpg" alt="GoTurant Bike Taxi, Auto, E-Rickshaw & Cab Fleet" />
                </div>
              </div>
            );
          }

          return (
            <div className="container" style={{ maxWidth: 620 }}>
              {/* Step 3: Looking for Ride (Matches Rapido Screenshots 7 & 9) */}
              {activeRide && activeRide.status === 'searching' && (
                <div className="looking-shell">
                  <div
                    style={{
                      width: 92,
                      height: 92,
                      borderRadius: '50%',
                      background: '#fef3c7',
                      margin: '0 auto 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '3px solid #ffca20',
                    }}
                  >
                    <User size={46} color="#111827" />
                  </div>
                  <div style={{ fontSize: 15, color: '#4b5563', fontWeight: 600 }}>Looking for your</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#111827', marginTop: 2 }}>
                    {activeRide.booking_type === 'parcel'
                      ? 'Parcel Delivery'
                      : `${(SERVICES_META.find((m) => m.key === activeRide.vehicle_category)?.title || activeRide.vehicle_category)} ride`}
                  </div>

                  <div className="looking-progress-track">
                    <div
                      className="looking-progress-fill"
                      style={{ width: `${Math.max(8, Math.round(((90 - searchingSecondsLeft) / 90) * 100))}%` }}
                    />
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b', marginBottom: 14 }}>
                    Contacting verified Captains nearby • {searchingSecondsLeft}s left • ₹{activeRide.final_fare} ({String(activeRide.payment_method || 'cash').toUpperCase()})
                  </div>

                  <div className="rapido-route-card" style={{ textAlign: 'left' }}>
                    <div className="rapido-route-row">
                      <span className="rapido-dot-pickup" />
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{activeRide.pickup_name}</span>
                    </div>
                    <div className="rapido-route-row">
                      <span className="rapido-dot-drop" />
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{activeRide.drop_name}</span>
                    </div>
                  </div>

                  <button type="button" className="cancel-outline-btn" onClick={handleCancelRide}>
                    Cancel ride
                  </button>
                </div>
              )}

              {/* Search Timeout Retry / Cancel Prompt */}
              {!activeRide && !pendingPaymentRide && searchTimeoutPrompt && (
                <div className="looking-shell">
                  <AlertTriangle size={44} color="#ea580c" style={{ marginBottom: 10 }} />
                  <h3 style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}>{searchTimeoutPrompt.title}</h3>
                  <p style={{ fontSize: 14, color: '#4b5563', marginBottom: 18 }}>{searchTimeoutPrompt.reason}</p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="cancel-outline-btn"
                      onClick={() => {
                        setSearchTimeoutPrompt(null);
                        setWebStep('book');
                      }}
                    >
                      Change Vehicle
                    </button>
                    <button
                      type="button"
                      className="btn-yellow-block"
                      onClick={() => {
                        setSearchTimeoutPrompt(null);
                        handleBookRideClick();
                      }}
                    >
                      Retry Ride
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Captain Arriving / Active Trip / Completed Unpaid Payment / Rating */}
              {(activeRide && activeRide.status !== 'searching') || pendingPaymentRide ? (() => {
                const ride = activeRide || pendingPaymentRide;
                const isCompletedPending = ride.status === 'completed';
                const pinValue =
                  ride.status === 'started' && ride.drop_otp
                    ? String(ride.drop_otp)
                    : String(ride.otp || '0000');
                const pinDigits = pinValue.padEnd(4, '0').slice(0, 4).split('');
                const capName = ride.captains?.profiles?.full_name || 'GoTurant Captain';
                const capPhone = ride.captains?.profiles?.phone || '';
                const capLat = Number(ride.captains?.current_lat);
                const capLng = Number(ride.captains?.current_lng);
                const etaMins =
                  Number.isFinite(capLat) && Number.isFinite(capLng) && capLat !== 0
                    ? Math.max(1, Math.round(haversineKm({ lat: capLat, lng: capLng }, { lat: Number(ride.pickup_lat), lng: Number(ride.pickup_lng) }) * 3))
                    : 2;

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {paymentBanner && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 12,
                          fontSize: 12.5,
                          fontWeight: 800,
                          background: paymentBanner.ok ? '#dcfce7' : '#fef3c7',
                          color: paymentBanner.ok ? '#166534' : '#92400e',
                          border: `1px solid ${paymentBanner.ok ? '#16a34a' : '#f59e0b'}`,
                        }}
                      >
                        <span>{paymentBanner.text}</span>
                        <button type="button" onClick={() => setPaymentBanner(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                          <X size={15} />
                        </button>
                      </div>
                    )}

                    {/* Top Trip Bar + SOS Pill */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 900, fontSize: 13, color: '#1b4388' }}>
                        {isCompletedPending ? 'COMPLETED • PAYMENT PENDING' : `${ride.status.toUpperCase()} • ${ride.ride_code}`}
                      </span>
                      <button type="button" className="sos-pill-btn" onClick={() => handleWebSos(ride)}>
                        <ShieldAlert size={15} /> SOS
                      </button>
                    </div>
                    {sosNotice && (
                      <div style={{ background: '#fef2f2', border: '1px solid #dc2626', color: '#991b1b', borderRadius: 12, padding: '10px 12px', fontSize: 12.5, fontWeight: 800 }}>
                        {sosNotice}
                      </div>
                    )}

                    {/* Status + Track Ride Toggle */}
                    <div className="rapido-route-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 0 }}>
                      <div>
                        <div style={{ fontSize: 19, fontWeight: 900, color: '#111827', lineHeight: 1.25 }}>
                          {isCompletedPending
                            ? `Ride Finished • Fare ₹${ride.final_fare}`
                            : ride.status === 'started'
                              ? `Trip in progress • ₹${ride.final_fare}`
                              : ride.status === 'arriving'
                                ? 'Captain has reached Pickup Point!'
                                : `Your captain is arriving in ${etaMins} mins`}
                        </div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                          {ride.distance_km} km • {String(ride.payment_method || 'cash').toUpperCase()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowActiveMap((v) => !v)}
                        style={{
                          background: '#eff6ff',
                          border: '1.5px solid #bfdbfe',
                          borderRadius: 14,
                          padding: '8px 10px',
                          cursor: 'pointer',
                          textAlign: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <MapPin size={20} color="#2563eb" style={{ display: 'block', margin: '0 auto 2px' }} />
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#1d4ed8' }}>
                          {showActiveMap ? 'Hide map' : 'Track ride'}
                        </span>
                      </button>
                    </div>

                    {showActiveMap && (
                      <WebLiveMap
                        pickupCoords={pickupCoords}
                        dropCoords={dropCoords}
                        pickupLabel={pickupQuery}
                        dropLabel={dropQuery}
                        freeCaptains={freeCaptains}
                        activeRide={ride}
                        distanceKm={Number(ride.distance_km || distanceKm)}
                        height={240}
                        onPickMapPoint={handlePickMapPoint}
                      />
                    )}

                    {/* Confirm Acceptance Banner if needed */}
                    {ride.status === 'accepted' && !ride.passenger_confirmed && (
                      <div style={{ background: '#fffbeb', border: '2px solid #ffca20', borderRadius: 16, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                        <div>
                          <div style={{ fontWeight: 900, fontSize: 14 }}>Captain Assigned!</div>
                          <div style={{ fontSize: 12, color: '#4b5563' }}>Confirm ride to share OTP &amp; lock Captain.</div>
                        </div>
                        <button
                          type="button"
                          onClick={handleConfirmAcceptedRide}
                          style={{ background: '#16a34a', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 16px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Confirm Ride
                        </button>
                      </div>
                    )}

                    {/* 4-Box PIN Card (Start Ride PIN or Smart Drop PIN) */}
                    {!isCompletedPending && (
                      <div className="rapido-route-card" style={{ marginBottom: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: '#4b5563' }}>
                            {ride.status === 'started' ? 'Smart Drop PIN' : 'Start ride with PIN'}
                          </span>
                          <div className="pin-digit-row">
                            {pinDigits.map((d, idx) => (
                              <span key={idx} className="pin-digit-box">{d}</span>
                            ))}
                          </div>
                        </div>

                        {ride.captains && (
                          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                            <div>
                              <div style={{ fontSize: 18, fontWeight: 900, color: '#111827' }}>
                                {ride.captains.vehicle_number || 'Verified Vehicle'}
                              </div>
                              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#6b7280', marginTop: 2 }}>
                                {ride.captains.vehicle_model || ''} • {ride.captains.captain_code}
                              </div>
                              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#1f2937', marginTop: 4 }}>
                                {capName}
                              </div>
                              {capPhone && (
                                <a
                                  href={`tel:${capPhone}`}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    marginTop: 10,
                                    padding: '8px 14px',
                                    borderRadius: 999,
                                    border: '1px solid #cbd5e1',
                                    background: '#ffffff',
                                    color: '#111827',
                                    fontWeight: 800,
                                    fontSize: 13,
                                    textDecoration: 'none',
                                  }}
                                >
                                  <Phone size={14} /> Call Captain
                                </a>
                              )}
                            </div>

                            <div style={{ textAlign: 'center', flexShrink: 0 }}>
                              {ride.captains.profile_photo_url ? (
                                <img
                                  src={ride.captains.profile_photo_url}
                                  alt={capName}
                                  style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e2e8f0' }}
                                />
                              ) : (
                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #ffca20' }}>
                                  <User size={28} color="#111827" />
                                </div>
                              )}
                              <div style={{ marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 3, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 99, padding: '2px 8px', fontSize: 12, fontWeight: 800 }}>
                                {Number(ride.captains.rating || 4.8).toFixed(1)} <Star size={12} fill="#ffca20" color="#ca8a04" />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Online Payment Block (After Accept or After Completion if unpaid!) */}
                    {ride.payment_method === 'upi' && ride.payment_status === 'paid' && (
                      <div style={{ padding: 12, borderRadius: 14, background: '#dcfce7', color: '#166534', fontWeight: 800, fontSize: 13.5, textAlign: 'center' }}>
                        <CheckCircle2 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                        Paid Online Verified (₹{ride.final_fare})
                      </div>
                    )}
                    {ride.payment_method === 'upi' && ride.payment_status !== 'paid' && (
                      <div className="rapido-route-card" style={{ borderColor: '#86efac', background: '#f0fdf4', marginBottom: 0 }}>
                        <div style={{ fontWeight: 900, fontSize: 14, color: '#166534', marginBottom: 8 }}>
                          {isCompletedPending ? `Complete Online Payment (₹${ride.final_fare})` : `Pay Online via PayU (₹${ride.final_fare})`}
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            disabled={paymentBusy}
                            onClick={() =>
                              launchWebPayment({
                                amount: ride.final_fare,
                                purpose: ride.booking_type === 'parcel' ? 'parcel_payment' : 'ride_payment',
                                rideId: ride.id,
                              })
                            }
                            style={{ flex: 2, padding: 12, borderRadius: 12, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 800, cursor: 'pointer' }}
                          >
                            {paymentBusy ? 'Opening Checkout...' : `Pay ₹${ride.final_fare} Online`}
                          </button>
                          <button
                            type="button"
                            disabled={paymentBusy}
                            onClick={() => verifyWebPaymentOrder('', ride.id)}
                            style={{ flex: 1, padding: 12, borderRadius: 12, border: '1px solid #cbd5e1', background: '#fff', color: '#111827', fontWeight: 800, cursor: 'pointer', fontSize: 12 }}
                          >
                            <RefreshCw size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                            Verify
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Pickup & Drop Card + Share Link */}
                    <div className="rapido-route-card" style={{ marginBottom: 0 }}>
                      <div className="rapido-route-row">
                        <span className="rapido-dot-pickup" />
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 800, color: '#16a34a' }}>Pickup</div>
                          <div style={{ fontSize: 13.5, fontWeight: 700 }}>{ride.pickup_name}</div>
                        </div>
                      </div>
                      <div className="rapido-route-row" style={{ marginTop: 6 }}>
                        <span className="rapido-dot-drop" />
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 800, color: '#dc2626' }}>Drop</div>
                          <div style={{ fontSize: 13.5, fontWeight: 700 }}>{ride.drop_name}</div>
                        </div>
                      </div>
                      {!isCompletedPending && (
                        <button
                          type="button"
                          onClick={() => handleCopyShareLink(ride)}
                          style={{
                            width: '100%',
                            marginTop: 12,
                            padding: '10px 12px',
                            borderRadius: 12,
                            border: '1px solid #bfdbfe',
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            fontWeight: 800,
                            fontSize: 13,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                          }}
                        >
                          {copyDone ? <Check size={15} /> : <Copy size={15} />}
                          {copyDone ? 'Tracking link copied!' : 'Copy ride tracking link and share'}
                        </button>
                      )}
                    </div>

                    {isCompletedPending ? (
                      <div className="rapido-route-card" style={{ marginBottom: 0 }}>
                        <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 8 }}>Rate Captain</div>
                        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button key={s} type="button" onClick={() => setRideStars(s)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                              <Star size={24} fill={s <= rideStars ? '#ffca20' : 'none'} color={s <= rideStars ? '#ca8a04' : '#cbd5e1'} />
                            </button>
                          ))}
                        </div>
                        <input
                          className="input-std"
                          placeholder="Optional feedback..."
                          value={rideReview}
                          onChange={(e) => setRideReview(e.target.value)}
                          style={{ marginBottom: 10 }}
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn-yellow-block"
                            disabled={ratingBusy}
                            onClick={() => handleSubmitRideRating(ride)}
                            style={{ flex: 2, padding: 11 }}
                          >
                            {ratingBusy ? 'Submitting...' : 'Submit Rating'}
                          </button>
                          <button
                            type="button"
                            className="cancel-outline-btn"
                            onClick={() => {
                              setPendingPaymentRide(null);
                              setWebStep('hero');
                            }}
                            style={{ flex: 1, color: '#111827', padding: 11 }}
                          >
                            Home
                          </button>
                        </div>
                      </div>
                    ) : (
                      ride.status !== 'started' && (
                        <button type="button" className="cancel-outline-btn" onClick={handleCancelRide}>
                          Cancel Ride
                        </button>
                      )
                    )}
                  </div>
                );
              })() : justCompletedRide && !activeRide && !pendingPaymentRide ? (
                /* Completed Paid Ride Quick Rating Card */
                <div className="looking-shell" style={{ textAlign: 'left', padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <CheckCircle2 size={24} color="#16a34a" />
                    <strong style={{ fontSize: 18 }}>Ride Completed • ₹{justCompletedRide.final_fare}</strong>
                  </div>
                  <div style={{ fontSize: 13, color: '#4b5563', marginBottom: 12 }}>
                    {justCompletedRide.pickup_name} → {justCompletedRide.drop_name}
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 13.5, marginBottom: 6 }}>
                    Rate {justCompletedRide.captains?.profiles?.full_name || 'Captain'}
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} type="button" onClick={() => setRideStars(s)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                        <Star size={26} fill={s <= rideStars ? '#ffca20' : 'none'} color={s <= rideStars ? '#ca8a04' : '#cbd5e1'} />
                      </button>
                    ))}
                  </div>
                  <input
                    className="input-std"
                    placeholder="Optional feedback..."
                    value={rideReview}
                    onChange={(e) => setRideReview(e.target.value)}
                    style={{ marginBottom: 10 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn-yellow-block"
                      disabled={ratingBusy}
                      onClick={() => handleSubmitRideRating(justCompletedRide)}
                      style={{ flex: 2, padding: 12 }}
                    >
                      {ratingBusy ? 'Submitting...' : 'Submit Rating'}
                    </button>
                    <button
                      type="button"
                      className="cancel-outline-btn"
                      onClick={() => {
                        setJustCompletedRide(null);
                        setWebStep('hero');
                      }}
                      style={{ flex: 1, color: '#111827', padding: 12 }}
                    >
                      Book Another
                    </button>
                  </div>
                </div>
              ) : (
                /* Step 2: Rapido Route + Interactive Map + Unified Vehicle & Parcel List (Screenshots 6 & 10) */
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusMsg('');
                        setWebStep('hero');
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', fontWeight: 800, fontSize: 15, cursor: 'pointer', color: '#111827' }}
                    >
                      <ArrowLeft size={20} /> Back
                    </button>
                    {profile ? (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusMsg('');
                          setWalletModalOpen(true);
                        }}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#dcfce7', color: '#166534', border: '1px solid #86efac', borderRadius: 999, padding: '4px 10px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                      >
                        <Wallet size={12} /> ₹{profile.wallet_balance || 0}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAuthModalOpen(true)}
                        style={{ background: 'none', border: 'none', color: '#1b4388', fontWeight: 800, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Sign in with Google
                      </button>
                    )}
                  </div>

                  {/* Pickup + Drop Connected Card */}
                  <div className="rapido-route-card">
                    <div className="rapido-route-row">
                      <span className="rapido-dot-pickup" />
                      <input
                        className="location-input"
                        style={{ padding: '6px 0', fontSize: 13.5 }}
                        value={pickupQuery}
                        onChange={(e) => {
                          setPickupQuery(e.target.value);
                          searchPlaces(e.target.value, setPickupSuggestions);
                        }}
                        placeholder="Pickup Location"
                      />
                      <button type="button" onClick={detectGps} title="Current GPS" style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer' }}>
                        <Crosshair size={14} color="#16a34a" />
                      </button>
                    </div>
                    {pickupSuggestions.length > 0 && (
                      <div className="suggestions-box" style={{ marginTop: 4 }}>
                        {pickupSuggestions.map((s, idx) => (
                          <div
                            key={idx}
                            className="suggestion-row"
                            onClick={() => {
                              setPickupQuery(s.name);
                              setPickupCoords({ lat: s.lat, lng: s.lng });
                              setPickupSuggestions([]);
                            }}
                          >
                            <strong>{s.name}</strong> <span style={{ color: '#6b7280' }}>{s.area}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 1, background: '#f1f5f9' }} />
                      {dropCoords && (
                        <button
                          type="button"
                          onClick={handleSwapLocations}
                          title="Swap Pickup and Drop"
                          style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 99, padding: '3px 8px', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <ArrowUpDown size={11} /> Swap
                        </button>
                      )}
                    </div>
                    <div className="rapido-route-row">
                      <span className="rapido-dot-drop" />
                      <input
                        className="location-input"
                        style={{ padding: '6px 0', fontSize: 13.5 }}
                        value={dropQuery}
                        onChange={(e) => {
                          setDropQuery(e.target.value);
                          setDropCoords(null);
                          searchPlaces(e.target.value, setDropSuggestions);
                        }}
                        placeholder="Enter Drop Location"
                      />
                    </div>
                    {dropSuggestions.length > 0 && (
                      <div className="suggestions-box" style={{ marginTop: 4 }}>
                        {dropSuggestions.map((s, idx) => (
                          <div
                            key={idx}
                            className="suggestion-row"
                            onClick={() => {
                              setDropQuery(s.name);
                              setDropCoords({ lat: s.lat, lng: s.lng });
                              setDropSuggestions([]);
                            }}
                          >
                            <strong>{s.name}</strong> <span style={{ color: '#6b7280' }}>{s.area}</span>
                            {s.distKm > 80 && (
                              <span style={{ marginLeft: 6, fontSize: 11, color: '#dc2626', fontWeight: 800 }}>
                                • {s.distKm} km
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Interactive Map */}
                  <WebLiveMap
                    pickupCoords={pickupCoords}
                    dropCoords={dropCoords}
                    pickupLabel={pickupQuery}
                    dropLabel={dropQuery}
                    freeCaptains={freeCaptains}
                    activeRide={null}
                    distanceKm={distanceKm}
                    height={235}
                    onPickMapPoint={handlePickMapPoint}
                  />

                  {/* Unified Vertical List: All 6 GoTurant Vehicles + Parcel (Upfront Fares Always Visible!) */}
                  <div className="rapido-vehicle-list">
                    {SERVICES_META.map((v) => {
                      const fare = dropCoords ? estimateFare(v.key, false) : 0;
                      const allowed = isVehicleDistanceAllowed(v.key);
                      const nearby = countNearbyFreeCaptains(v.key);
                      const selected = bookingType === 'ride' && vehicleCat === v.key;
                      return (
                        <button
                          key={v.key}
                          type="button"
                          className={`rapido-vehicle-item ${selected ? 'selected' : ''}`}
                          style={{ opacity: allowed ? 1 : 0.65 }}
                          onClick={() => {
                            setBookingType('ride');
                            setVehicleCat(v.key);
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                            <img src={v.img} alt={v.title} style={{ width: 52, height: 38, objectFit: 'contain' }} />
                            <div>
                              <div style={{ fontWeight: 900, fontSize: 15, color: '#111827' }}>
                                {v.title}{' '}
                                <span style={{ fontSize: 11.5, fontWeight: 700, color: nearby > 0 ? '#16a34a' : '#6b7280', marginLeft: 4 }}>
                                  • {nearby > 0 ? `${nearby} available` : 'No Available Captain'}
                                </span>
                              </div>
                              <div style={{ fontSize: 12, color: allowed ? '#6b7280' : '#dc2626', fontWeight: allowed ? 500 : 700 }}>
                                {!allowed ? 'Long trip — Choose Cab AC / SUV' : v.subtitle}
                              </div>
                            </div>
                          </div>
                          <div style={{ fontWeight: 900, fontSize: 17, color: '#111827', whiteSpace: 'nowrap' }}>
                            {dropCoords ? (allowed ? `₹${fare}` : '--') : ''}
                          </div>
                        </button>
                      );
                    })}

                    {/* Parcel Row inside Unified Booking List */}
                    {(() => {
                      const pFare = dropCoords ? estimateFare(parcelVehCat, true) : 0;
                      const pFree = ['bike', 'auto', 'e_rickshaw'].reduce(
                        (s, k) => s + countNearbyFreeCaptains(k),
                        0
                      );
                      const pSel = bookingType === 'parcel';
                      return (
                        <button
                          type="button"
                          className={`rapido-vehicle-item ${pSel ? 'selected' : ''}`}
                          onClick={() => setBookingType('parcel')}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                            <img src={PARCEL_SERVICE_META.img} alt="Parcel" style={{ width: 52, height: 38, objectFit: 'contain' }} />
                            <div>
                              <div style={{ fontWeight: 900, fontSize: 15, color: '#111827' }}>
                                Parcel ({SERVICES_META.find((m) => m.key === parcelVehCat)?.title || 'Bike'}){' '}
                                <span style={{ fontSize: 11.5, fontWeight: 700, color: pFree > 0 ? '#16a34a' : '#6b7280', marginLeft: 4 }}>
                                  • {pFree > 0 ? `${pFree} available` : 'Check nearby'}
                                </span>
                              </div>
                              <div style={{ fontSize: 12, color: '#6b7280' }}>Fast insured packet delivery</div>
                            </div>
                          </div>
                          <div style={{ fontWeight: 900, fontSize: 17, color: '#111827', whiteSpace: 'nowrap' }}>
                            {dropCoords ? `₹${pFare}` : ''}
                          </div>
                        </button>
                      );
                    })()}
                  </div>

                  {bookingType === 'parcel' && (
                    <div style={{ background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: 14, padding: 12, marginBottom: 10, fontSize: 12 }}>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                        {['bike', 'auto', 'e_rickshaw'].map((pk) => (
                          <button
                            key={pk}
                            type="button"
                            onClick={() => setParcelVehCat(pk)}
                            style={{
                              flex: 1,
                              padding: '6px 8px',
                              borderRadius: 10,
                              border: parcelVehCat === pk ? '2px solid #111827' : '1px solid #cbd5e1',
                              background: parcelVehCat === pk ? '#fef9c3' : '#fff',
                              fontWeight: 800,
                              cursor: 'pointer',
                              fontSize: 11.5,
                            }}
                          >
                            {pk === 'bike' ? 'Bike (≤5kg)' : pk === 'auto' ? 'Auto (≤25kg)' : 'E-Rick (≤50kg)'}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input className="input-std" placeholder="Receiver Name *" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} />
                        <input className="input-std" placeholder="Receiver Mobile *" value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} />
                        <input className="input-std" type="number" min="1" max="50" placeholder="Weight (kg)" value={parcelWeight} onChange={(e) => setParcelWeight(e.target.value)} />
                        <select className="input-std" value={parcelPayer} onChange={(e) => setParcelPayer(e.target.value)}>
                          <option value="sender">Sender Pays</option>
                          <option value="receiver">Receiver Pays</option>
                        </select>
                      </div>
                      <input className="input-std" style={{ marginTop: 8 }} placeholder="Packet Note (e.g. Clothes / Documents)" value={parcelDesc} onChange={(e) => setParcelDesc(e.target.value)} />
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontWeight: 700 }}>
                        <input type="checkbox" checked={parcelSafeAck} onChange={(e) => setParcelSafeAck(e.target.checked)} />
                        Confirm parcel contains NO illegal, cash, or hazardous items.
                      </label>
                    </div>
                  )}

                  {/* Optional Landmark & Schedule toggle */}
                  <div style={{ marginBottom: 10 }}>
                    <button
                      type="button"
                      onClick={() => setShowExtrasRow((v) => !v)}
                      style={{ background: 'none', border: 'none', fontSize: 12.5, fontWeight: 700, color: '#4b5563', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {showExtrasRow ? 'Hide Landmark / Schedule' : '+ Add Pickup Landmark or Schedule Ride'}
                    </button>
                    {showExtrasRow && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <input
                          className="input-std"
                          style={{ flex: 2, minWidth: 160, marginTop: 0 }}
                          placeholder="Pickup Landmark Note (e.g. Gate 2)"
                          value={pickupLandmark}
                          onChange={(e) => setPickupLandmark(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => setIsScheduled(!isScheduled)}
                          style={{ padding: '8px 12px', borderRadius: 12, border: '1px solid #cbd5e1', background: isScheduled ? '#fef9c3' : '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                        >
                          <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                          {isScheduled ? 'Scheduled' : 'Ride Now'}
                        </button>
                        {isScheduled && (
                          <input
                            type="datetime-local"
                            className="input-std"
                            value={scheduledAt}
                            onChange={(e) => setScheduledAt(e.target.value)}
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {activeRegionBan && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fef2f2', border: '1px solid #dc2626', borderRadius: 12, padding: '10px 12px', marginBottom: 10, color: '#991b1b', fontSize: 12, fontWeight: 800 }}>
                      <AlertTriangle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
                      <span>Service Restricted in Area: {activeRegionBan}</span>
                    </div>
                  )}

                  {statusMsg && (
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>{statusMsg}</p>
                  )}

                  {/* Payment Row + Primary Book Button (Exact Rapido Screenshot 6 Footer) */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Wallet size={16} /> Payment via
                    </span>
                    <select
                      value={profile?.cod_blocked && payMethod === 'cash' ? 'upi' : payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                      style={{ padding: '7px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontWeight: 800, fontSize: 13, background: '#fff' }}
                    >
                      <option value="cash" disabled={Boolean(profile?.cod_blocked)}>
                        {profile?.cod_blocked ? 'Cash (COD Blocked)' : 'Cash'}
                      </option>
                      <option value="upi">UPI / Online Checkout</option>
                      <option value="wallet">GoTurant Wallet</option>
                    </select>
                  </div>

                  <button type="button" className="btn-yellow-block" onClick={handleBookRideClick}>
                    {dropCoords
                      ? `Book ${bookingType === 'parcel' ? 'Parcel' : selectedMeta.title} • ₹${chosenFare}`
                      : `Book ${bookingType === 'parcel' ? 'Parcel' : selectedMeta.title}`}
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      </section>

      {/* Our Services Section (Rapido Screenshot 2 Style + Parcel) */}
      <OurServicesSection
        onSelectVehicle={(key) => {
          setBookingType('ride');
          setVehicleCat(key);
          setWebStep('book');
          document.getElementById('hero-booking')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onSelectParcel={() => {
          setBookingType('parcel');
          setParcelVehCat('bike');
          setWebStep('book');
          document.getElementById('hero-booking')?.scrollIntoView({ behavior: 'smooth' });
        }}
        estimateFare={estimateFare}
        countNearbyFreeCaptains={countNearbyFreeCaptains}
      />

      {/* What We Offer Storytelling Section */}
      <WhatWeOfferSection />

      {/* Earn with GoTurant Blue Section */}
      <EarnCaptainSection captainDownloadUrl={captainApkOrStore} />

      {/* Download Now Section */}
      <DownloadNowSection passengerUrl={passengerApkOrStore} captainUrl={captainApkOrStore} />

      {/* Black Footer */}
      <BlackFooter
        passengerPlayUrl={passengerApkOrStore}
        passengerAppStoreUrl={passengerAppleOrWeb}
        captainPlayUrl={captainApkOrStore}
        contactInfo={contactInfo}
        onOpenLegal={(topic) => setLegalTopic(topic)}
        onOpenFeedback={() => {
          setFeedbackMsg('');
          setFeedbackModalOpen(true);
        }}
        onScrollBook={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      {/* Customer Feedback Modal */}
      {feedbackModalOpen && (
        <div className="modal-backdrop" onClick={() => setFeedbackModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 20, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquareHeart size={20} color="#ca8a04" /> Share Feedback
              </h3>
              <button
                onClick={() => setFeedbackModalOpen(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 99, padding: 6, cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitFeedback}>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>
                Rate your GoTurant experience
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackStars(star)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 2,
                    }}
                  >
                    <Star
                      size={28}
                      fill={star <= feedbackStars ? '#ffca20' : 'none'}
                      color={star <= feedbackStars ? '#ca8a04' : '#cbd5e1'}
                    />
                  </button>
                ))}
              </div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block' }}>
                Mobile Number (Optional)
              </label>
              <input
                className="input-std"
                maxLength={10}
                placeholder="9876543210"
                value={feedbackPhone}
                onChange={(e) => setFeedbackPhone(e.target.value)}
                style={{ marginBottom: 10 }}
              />
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block' }}>
                Your Feedback *
              </label>
              <textarea
                className="input-std"
                rows={4}
                placeholder="Tell us what you loved or how we can improve GoTurant..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
              />
              {feedbackMsg && (
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    marginTop: 8,
                    color: feedbackMsg.startsWith('Thank') ? '#16a34a' : '#dc2626',
                  }}
                >
                  {feedbackMsg}
                </p>
              )}
              <button type="submit" className="btn-yellow-block" style={{ marginTop: 14, padding: 13 }}>
                Submit Feedback
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Wallet Add Money Modal */}
      {walletModalOpen && profile && (
        <div className="modal-backdrop" onClick={() => setWalletModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 20, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Wallet size={20} color="#16a34a" /> GoTurant Wallet
              </h3>
              <button
                onClick={() => setWalletModalOpen(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 99, padding: 6, cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ background: '#111827', color: '#fff', borderRadius: 16, padding: 16, marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: '#9ca3af', fontWeight: 700 }}>Available Wallet Balance</div>
              <div style={{ fontSize: 30, fontWeight: 900, color: '#ffca20' }}>₹{profile.wallet_balance || 0}</div>
            </div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Quick Add Money via Online Gateway (UPI / Cards)
            </label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              {[50, 100, 200, 500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setWalletAmount(String(amt))}
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    borderRadius: 10,
                    border: Number(walletAmount) === amt ? '2px solid #111827' : '1px solid #cbd5e1',
                    background: Number(walletAmount) === amt ? '#fef9c3' : '#fff',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
            <input
              type="number"
              min="10"
              max="10000"
              className="input-std"
              placeholder="Enter amount (₹10 – ₹10,000)"
              value={walletAmount}
              onChange={(e) => setWalletAmount(e.target.value)}
            />
            {statusMsg && (
              <p style={{ fontSize: 12, color: '#dc2626', fontWeight: 700, marginTop: 8 }}>{statusMsg}</p>
            )}
            <button
              type="button"
              disabled={paymentBusy}
              className="btn-yellow-block"
              style={{ marginTop: 14, padding: 13 }}
              onClick={() =>
                launchWebPayment({
                  amount: Number(walletAmount || 0),
                  purpose: 'passenger_wallet_topup',
                })
              }
            >
              {paymentBusy ? 'Connecting to Payment Gateway...' : `Add ₹${Number(walletAmount || 0)} to Wallet`}
            </button>
          </div>
        </div>
      )}

      {/* Google Sign-In + Mandatory Phone OTP Modal */}
      {authModalOpen && (
        <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 20, fontWeight: 900 }}>
                {googleUser && needsGooglePhone ? 'Complete Mobile Verification' : 'Sign in to GoTurant'}
              </h3>
              <button
                onClick={() => setAuthModalOpen(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 99, padding: 6, cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            {statusMsg && (
              <p
                style={{
                  fontSize: 12,
                  color:
                    statusMsg.toLowerCase().includes('signed in') ||
                    statusMsg.toLowerCase().includes('otp sent')
                      ? '#16a34a'
                      : '#dc2626',
                  fontWeight: 700,
                  marginBottom: 10,
                }}
              >
                {statusMsg}
              </p>
            )}
            {!(googleUser && needsGooglePhone) ? (
              <div>
                <p style={{ fontSize: 13, color: '#475569', marginBottom: 14, lineHeight: 1.5 }}>
                  Sign in with your Google account. New accounts require mobile OTP verification before booking.
                </p>
                <button
                  type="button"
                  disabled={googleSigningIn}
                  onClick={handleGoogleSignIn}
                  style={{
                    width: '100%',
                    padding: '13px 16px',
                    fontSize: 15,
                    fontWeight: 800,
                    background: '#ffffff',
                    color: '#111827',
                    border: '2px solid #e2e8f0',
                    borderRadius: 14,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>{googleSigningIn ? 'Opening Google...' : 'Continue with Google'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={otpSent ? handleCompleteGooglePhone : handleSendPhoneOtp}>
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: '8px 12px',
                    marginBottom: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#16a34a', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    ✓ {googleUser.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleSwitchGoogleAccount}
                    style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                  >
                    Switch
                  </button>
                </div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Full Name *</label>
                <input
                  className="input-std"
                  placeholder="Enter your full name"
                  value={fullNameInput}
                  disabled={otpSent}
                  onChange={(e) => setFullNameInput(e.target.value)}
                />
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 10 }}>
                  10-Digit Mobile Number (+91) *
                </label>
                <input
                  className="input-std"
                  maxLength={10}
                  placeholder="9876543210"
                  value={phoneInput}
                  disabled={otpSent}
                  onChange={(e) => setPhoneInput(e.target.value)}
                />
                {!otpSent ? (
                  <>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button
                        type="button"
                        onClick={() => setOtpChannel('whatsapp')}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: 10,
                          border: otpChannel === 'whatsapp' ? '2px solid #16a34a' : '1px solid #cbd5e1',
                          background: otpChannel === 'whatsapp' ? '#dcfce7' : '#fff',
                          fontWeight: 700,
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        WhatsApp OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => setOtpChannel('sms')}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: 10,
                          border: otpChannel === 'sms' ? '2px solid #111827' : '1px solid #cbd5e1',
                          background: otpChannel === 'sms' ? '#fef9c3' : '#fff',
                          fontWeight: 700,
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        SMS OTP
                      </button>
                    </div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 10 }}>
                      Referral Code (Optional)
                    </label>
                    <input
                      className="input-std"
                      placeholder="e.g. GT4512"
                      value={refInput}
                      onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                    />
                    <button
                      type="submit"
                      disabled={googleSigningIn}
                      className="btn-yellow-block"
                      style={{ width: '100%', marginTop: 14, padding: 13 }}
                    >
                      <ShieldCheck size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                      {googleSigningIn ? 'Checking...' : 'Verify & Continue'}
                    </button>
                  </>
                ) : (
                  <>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginTop: 10 }}>
                      Enter 6-Digit OTP *
                    </label>
                    <input
                      className="input-std"
                      maxLength={6}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    />
                    <button
                      type="submit"
                      disabled={googleSigningIn}
                      className="btn-yellow-block"
                      style={{ width: '100%', marginTop: 14, padding: 13 }}
                    >
                      {googleSigningIn ? 'Verifying OTP...' : 'Verify OTP & Complete Login'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setStatusMsg('');
                      }}
                      style={{ width: '100%', marginTop: 8, background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                    >
                      Change Mobile Number
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      <LegalModal topicKey={legalTopic} contactInfo={contactInfo} onClose={() => setLegalTopic(null)} />
    </div>
  );
}
