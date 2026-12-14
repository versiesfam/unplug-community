"use client";

import { useState } from "react";

function ageOf(dob: string) {
  const d = new Date(dob + "T00:00:00");
  if (!dob || Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

/** Date of birth, and parent details when the person is under 18. */
export function AgeFields({ af }: { af: boolean }) {
  const [dob, setDob] = useState("");
  const age = ageOf(dob);
  const minor = age !== null && age < 18;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="space-y-3">
      <label className="label">
        {af ? "Geboortedatum" : "Date of birth"}
        <input className="input" name="date_of_birth" type="date" max={today} required value={dob} onChange={(e) => setDob(e.target.value)} />
      </label>
      {age !== null && !minor && (
        <p className="text-sm text-grass">{af ? "18 of ouer: jou rekening word dadelik geskep." : "18 or older: your account is created straight away."}</p>
      )}
      {minor && (
        <div className="rounded-lg border-2 border-maroon/40 bg-maroon/5 p-3 space-y-3">
          <p className="text-sm">
            {af
              ? "Jy is jonger as 18. Ons het jou ouer of voog se toestemming nodig. Ons stuur vir hulle 'n e-pos, en jou rekening werk sodra hulle goedkeur."
              : "You are under 18. We need your parent or guardian's permission. We'll email them, and your account works once they approve."}
          </p>
          <label className="label">{af ? "Ouer of voog se volle naam" : "Parent or guardian's full name"}
            <input className="input" name="parent_name" required />
          </label>
          <label className="label">{af ? "Ouer of voog se e-pos" : "Parent or guardian's email"}
            <input className="input" name="parent_email" type="email" required />
          </label>
        </div>
      )}
    </div>
  );
}
