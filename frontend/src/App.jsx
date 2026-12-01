import { useEffect, useState } from "react";
import { NavLink, Routes, Route } from "react-router-dom";
import { Activity, AlertTriangle, MapPin, Users, ClipboardList, HeartPulse, Phone, Plus, Trash2, ExternalLink, RefreshCw } from "lucide-react";
import api from "./api";

function Header() {
  return <header className="topbar"><div className="brand"><span className="brand-icon"><HeartPulse size={22}/></span><span>MediQuick<small>Emergency Healthcare Support</small></span></div><nav><NavLink to="/">Patient</NavLink><NavLink to="/contacts">Contacts</NavLink><NavLink to="/hospital">Hospital dashboard</NavLink></nav></header>;
}

function Patient() {
  const [profile, setProfile] = useState({ name: "Demo Patient", phone: "" });
  const [location, setLocation] = useState(null);
  const [locMessage, setLocMessage] = useState("Location not fetched yet");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [incidents, setIncidents] = useState([]);

  const getLocation = () => {
    if (!navigator.geolocation) { setLocMessage("Geolocation is not supported by this browser."); return; }
    setLocMessage("Requesting location permission…");
    navigator.geolocation.getCurrentPosition(
      p => { const loc = { latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: p.coords.accuracy }; setLocation(loc); setLocMessage("Location acquired"); },
      e => setLocMessage(e.message || "Unable to get location. Allow location permission and use localhost or HTTPS."),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const loadIncidents = async () => { try { const r = await api.get("/incidents"); setIncidents(r.data); } catch { /* API may not be started yet */ } };
  useEffect(() => { loadIncidents(); }, []);

  const triggerSOS = async () => {
    setMessage("");
    if (!profile.name.trim()) return setMessage("Please enter patient name.");
    if (!location) return setMessage("Please fetch your GPS location before sending SOS.");
    setBusy(true);
    try {
      const r = await api.post("/incidents/sos", { patientName: profile.name, phone: profile.phone, description: "Emergency SOS triggered from patient dashboard", ...location });
      setMessage(`${r.data.message}. Incident ID: ${r.data.incident._id}. SMS results are shown in the incident record.`);
      loadIncidents();
    } catch (e) { setMessage(e.response?.data?.message || "Could not send SOS. Check that the backend and database are running."); }
    finally { setBusy(false); }
  };

  return <div className="page">
    <section className="hero"><div><span className="eyebrow">PATIENT SAFETY PORTAL</span><h1>Emergency support,<br/><em>when every second matters.</em></h1><p>Share your location and create an emergency incident for your saved contacts and response team.</p></div><div className="hero-mark"><Activity size={54}/><span>24/7<br/>SAFETY</span></div></section>
    <div className="notice"><AlertTriangle size={18}/><span><b>Student project demo:</b> This app is not connected to a verified emergency dispatch service. In a real emergency, call your local emergency number directly.</span></div>
    <div className="dashboard-grid">
      <section className="panel sos-panel"><div className="panel-heading"><div><span className="eyebrow">EMERGENCY ACTION</span><h2>Need immediate help?</h2></div><span className="live-dot">READY</span></div>
        <label className="field-label">Patient name</label><input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} placeholder="Your full name"/>
        <label className="field-label">Your phone number (optional)</label><input value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} placeholder="+91…"/>
        <div className="sos-wrap"><button className="sos-button" disabled={busy} onClick={triggerSOS}><AlertTriangle size={34}/><strong>{busy ? "SENDING…" : "SOS"}</strong><span>CREATE EMERGENCY ALERT</span></button></div>
        <p className="muted center">SOS creates an incident in the MediQuick database and attempts SMS only if Twilio is configured.</p>
        {message && <div className="feedback">{message}</div>}
      </section>
      <section className="panel location-panel"><div className="panel-heading"><div><span className="eyebrow">GPS SERVICES</span><h2>Your location</h2></div><MapPin className="red" size={24}/></div>
        <div className="map-placeholder"><MapPin size={38}/><span>{location ? "GPS coordinates acquired" : "Location preview"}</span></div>
        <p className="location-status">{locMessage}</p>
        {location && <div className="coordinates"><span>LATITUDE <b>{location.latitude.toFixed(6)}</b></span><span>LONGITUDE <b>{location.longitude.toFixed(6)}</b></span><a target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}>Open in Google Maps <ExternalLink size={14}/></a></div>}
        <button className="button secondary full" onClick={getLocation}><MapPin size={17}/> Get my current location</button>
      </section>
    </div>
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">ACTIVITY</span><h2>Recent emergency incidents</h2></div><button className="icon-button" onClick={loadIncidents}><RefreshCw size={17}/></button></div>
      {incidents.length ? <div className="table-wrap"><table><thead><tr><th>Patient</th><th>Date</th><th>Status</th><th>Location</th></tr></thead><tbody>{incidents.slice(0,5).map(i=><tr key={i._id}><td>{i.patientName}</td><td>{new Date(i.createdAt).toLocaleString()}</td><td><span className="status">{i.status}</span></td><td><a href={i.location.mapsUrl} target="_blank" rel="noreferrer">View map</a></td></tr>)}</tbody></table></div> : <p className="empty">No incidents recorded yet.</p>}
    </section>
  </div>;
}

function Contacts() {
  const [contacts,setContacts] = useState([]);
  const [form,setForm] = useState({name:"",phone:"",relationship:"Family"});
  const [message,setMessage] = useState("");
  const load = async () => { try { setContacts((await api.get("/contacts")).data); } catch { setMessage("Cannot load contacts. Is the backend running?"); } };
  useEffect(()=>{load();},[]);
  const add = async e => { e.preventDefault(); setMessage(""); try { await api.post("/contacts",form); setForm({name:"",phone:"",relationship:"Family"}); load(); } catch(err) { setMessage(err.response?.data?.message || "Could not save contact."); } };
  const remove = async id => { try { await api.delete(`/contacts/${id}`); load(); } catch { setMessage("Could not delete contact."); } };
  return <div className="page"><div className="page-title"><span className="eyebrow">YOUR SAFETY NETWORK</span><h1>Emergency contacts</h1><p>Add trusted people who may be notified when you create an SOS incident.</p></div>
    <div className="dashboard-grid contacts-grid"><section className="panel"><h2><Plus size={20}/> Add a contact</h2><form onSubmit={add}><label className="field-label">Full name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Contact name"/><label className="field-label">Phone number</label><input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91…"/><label className="field-label">Relationship</label><select value={form.relationship} onChange={e=>setForm({...form,relationship:e.target.value})}><option>Family</option><option>Friend</option><option>Caregiver</option><option>Other</option></select><button className="button primary full">Save emergency contact</button></form>{message&&<p className="feedback">{message}</p>}</section>
    <section className="panel"><div className="panel-heading"><h2><Users size={20}/> Saved contacts</h2><span className="count">{contacts.length}</span></div>{contacts.length ? contacts.map(c=><div className="contact-row" key={c._id}><div className="avatar">{c.name.charAt(0).toUpperCase()}</div><div className="contact-info"><b>{c.name}</b><span>{c.phone} · {c.relationship}</span></div><button className="icon-button danger" title="Delete contact" onClick={()=>remove(c._id)}><Trash2 size={17}/></button></div>) : <p className="empty">No contacts added. Add a trusted contact to get started.</p>}</section></div>
    <div className="notice"><Phone size={18}/><span>Always ask permission before adding someone's number. SMS is disabled until the backend owner configures a provider.</span></div>
  </div>;
}

function Hospital() {
  const [items,setItems] = useState([]);
  const [message,setMessage] = useState("");
  const load = async()=>{try{setItems((await api.get("/incidents")).data);setMessage("");}catch{setMessage("Could not connect to API. Start backend and MongoDB.");}};
  useEffect(()=>{load();},[]);
  const update = async(id,status)=>{try{await api.patch(`/incidents/${id}/status`,{status});load();}catch{setMessage("Could not update incident.");}};
  return <div className="page"><div className="page-title"><span className="eyebrow">RESPONSE OPERATIONS</span><h1>Hospital dashboard</h1><p>Review demo incidents and update their response status.</p></div>{message&&<div className="notice">{message}</div>}<section className="panel"><div className="panel-heading"><h2><ClipboardList size={20}/> Incident queue</h2><button className="button secondary" onClick={load}><RefreshCw size={16}/> Refresh</button></div>
    {items.length ? <div className="table-wrap"><table><thead><tr><th>Patient / phone</th><th>Reported</th><th>GPS location</th><th>Status</th><th>Update</th></tr></thead><tbody>{items.map(i=><tr key={i._id}><td><b>{i.patientName}</b><small className="table-small">{i.phone || "No phone supplied"}</small></td><td>{new Date(i.createdAt).toLocaleString()}</td><td><a href={i.location.mapsUrl} target="_blank" rel="noreferrer">Open map <ExternalLink size={13}/></a></td><td><span className="status">{i.status}</span></td><td><select value={i.status} onChange={e=>update(i._id,e.target.value)}><option>New</option><option>Acknowledged</option><option>Responding</option><option>Resolved</option></select></td></tr>)}</tbody></table></div> : <p className="empty">No incidents available yet.</p>}
  </section><div className="notice"><AlertTriangle size={18}/><span>This dashboard is a demonstration interface, not a staffed hospital console. It does not dispatch ambulances or confirm medical assistance.</span></div></div>;
}

export default function App() {
  return <><Header/><Routes><Route path="/" element={<Patient/>}/><Route path="/contacts" element={<Contacts/>}/><Route path="/hospital" element={<Hospital/>}/></Routes><footer>© {new Date().getFullYear()} MediQuick · Smart Emergency Healthcare Support System · Academic project demo</footer></>;
}
