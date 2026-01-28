<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faArrowLeft, faSave } from "@fortawesome/free-solid-svg-icons";

  export let studentId;
  export let goTo;

  let loading = true;
  let saving = false;
  let error = null;

  // ────────────── FIELDS ──────────────
  let registrationDate = "";
  let attendanceCategory = "";
  let title = "";
  let year = "";
  let name = "";
  let surname = "";
  let initials = "";
  let gender = "";
  let race = "";
  let dob = "";
  let nationality = "";
  let idPassport = "";
  let highestQualification = "";

  let streetNumber = "";
  let streetName = "";
  let town = "";
  let city = "";
  let province = "";
  let telephone = "";
  let cell = "";
  let email = "";

  let nextOfKinName = "";
  let nextOfKinRelation = "";
  let nextOfKinContact = "";

  let motherFirstName = "";
  let motherSurname = "";
  let motherEmail = "";
  let motherPhone = "";
  let motherAltPhone = "";

  let fatherFirstName = "";
  let fatherSurname = "";
  let fatherEmail = "";
  let fatherPhone = "";
  let fatherAltPhone = "";

  let isActive = true;

  // ────────────── VALIDATION ──────────────
  function validateAllFields() {
    const requiredFields = [
      ["registration date", registrationDate],
      ["attendance category", attendanceCategory],
      ["first name", name],
      ["surname", surname],
      ["gender", gender],
      ["date of birth", dob],
      ["street number", streetNumber],
      ["street name", streetName],
      ["town", town],
      ["city", city],
      ["province", province],
      ["cell number", cell],
      ["email", email],
    ];

    for (const [label, value] of requiredFields) {
      if (!value || String(value).trim() === "") {
        error = `Missing required field: ${label}`;
        return false;
      }
    }
    return true;
  }

  // ────────────── LOAD STUDENT ──────────────
  onMount(async () => {
    if (!studentId) {
      error = "No student ID provided";
      loading = false;
      return;
    }

    try {
      const data = await window.api.getStudentById(studentId);
      if (!data) {
        error = "Student not found";
        loading = false;
        return;
      }

      // MAP DATA WITH FALLBACKS
      registrationDate = data.registration_date ?? "";
      attendanceCategory = data.attendance_category ?? "";
      title = data.title ?? "";
      year = data.year ?? new Date().getFullYear();
      name = data.name ?? "";
      surname = data.surname ?? "";
      initials = data.initials ?? "";
      gender = data.gender ?? "";
      race = data.race ?? "";
      dob = data.dob ?? "";
      nationality = data.nationality ?? "";
      idPassport = data.id_passport ?? "";
      highestQualification = data.highest_qualification ?? "";

      streetNumber = data.street_number ?? "";
      streetName = data.street_name ?? "";
      town = data.town ?? "";
      city = data.city ?? "";
      province = data.province ?? "";
      telephone = data.telephone ?? "";
      cell = data.cell ?? "";
      email = data.email ?? "";

      nextOfKinName = data.next_of_kin_name ?? "";
      nextOfKinRelation = data.next_of_kin_relation ?? "";
      nextOfKinContact = data.next_of_kin_contact ?? "";

      motherFirstName = data.mother_first_name ?? "";
      motherSurname = data.mother_surname ?? "";
      motherEmail = data.mother_email ?? "";
      motherPhone = data.mother_phone ?? "";
      motherAltPhone = data.mother_alt_phone ?? "";

      fatherFirstName = data.father_first_name ?? "";
      fatherSurname = data.father_surname ?? "";
      fatherEmail = data.father_email ?? "";
      fatherPhone = data.father_phone ?? "";
      fatherAltPhone = data.father_alt_phone ?? "";

      isActive = !!data.is_active;
    } catch {
      error = "Failed to load learner data";
    } finally {
      loading = false;
    }
  });

  // ────────────── SAVE STUDENT ──────────────
  async function saveStudent() {
    error = null;

    if (!validateAllFields()) return;

    saving = true;
    try {
      await window.api.updateStudent({
        student: {
          id: studentId,
          registrationDate:
            registrationDate || new Date().toISOString().split("T")[0],
          attendanceCategory: attendanceCategory || null,
          title: title || null,
          year: year || new Date().getFullYear(),
          name,
          surname,
          initials: initials || null,
          gender: gender || null,
          race: race || null,
          dob,
          nationality: nationality || null,
          idPassport: idPassport || null,
          highestQualification: highestQualification || null,
          streetNumber: streetNumber || null,
          streetName: streetName || null,
          town: town || null,
          city: city || null,
          province: province || null,
          telephone: telephone || null,
          cell,
          email,
          nextOfKinName: nextOfKinName || null,
          nextOfKinRelation: nextOfKinRelation || null,
          nextOfKinContact: nextOfKinContact || null,
          motherFirstName: motherFirstName || null,
          motherSurname: motherSurname || null,
          motherEmail: motherEmail || null,
          motherPhone: motherPhone || null,
          motherAltPhone: motherAltPhone || null,
          fatherFirstName: fatherFirstName || null,
          fatherSurname: fatherSurname || null,
          fatherEmail: fatherEmail || null,
          fatherPhone: fatherPhone || null,
          fatherAltPhone: fatherAltPhone || null,
          isActive: isActive ? 1 : 0,
        },
      });

      alert("Learner updated successfully ✓");
      goTo("Students");
    } catch {
      error = "Failed to save changes";
    } finally {
      saving = false;
    }
  }
</script>

<!-- FORM -->
<div class="form-page">
  <h1>Edit Learner</h1>

  <button class="back-btn" on:click={() => goTo("Students")}>
    <FontAwesomeIcon icon={faArrowLeft} /> Back
  </button>

  {#if loading}
    <p class="hint">Loading learner data...</p>
  {:else if error}
    <p class="hint error">{error}</p>
  {:else}
    <form on:submit|preventDefault={saveStudent}>
      <div class="form-section">
        <h2>Learner Info</h2>
        <div class="form-grid">
          <div class="field">
            <label>First Name</label>
            <input bind:value={name} />
          </div>
          <div class="field">
            <label>Surname</label>
            <input bind:value={surname} />
          </div>
          <div class="field">
            <label>Initials</label>
            <input bind:value={initials} />
          </div>
          <div class="field">
            <label>Gender</label>
            <select bind:value={gender}>
              <option value="">Select</option>
              <option value="M">M</option>
              <option value="F">F</option>
            </select>
          </div>
          <div class="field">
            <label>Date of Birth</label>
            <input type="date" bind:value={dob} />
          </div>
          <div class="field">
            <label>Nationality</label>
            <input bind:value={nationality} />
          </div>
          <div class="field">
            <label>ID / Passport</label>
            <input bind:value={idPassport} />
          </div>
          <div class="field">
            <label>Highest Qualification</label>
            <input bind:value={highestQualification} />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2>Address</h2>
        <div class="form-grid">
          <div class="field">
            <label>Street Number</label>
            <input bind:value={streetNumber} />
          </div>
          <div class="field">
            <label>Street Name</label>
            <input bind:value={streetName} />
          </div>
          <div class="field">
            <label>Town</label>
            <input bind:value={town} />
          </div>
          <div class="field">
            <label>City</label>
            <input bind:value={city} />
          </div>
          <div class="field">
            <label>Province</label>
            <input bind:value={province} />
          </div>
          <div class="field">
            <label>Telephone</label>
            <input bind:value={telephone} />
          </div>
          <div class="field">
            <label>Cell</label>
            <input bind:value={cell} />
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" bind:value={email} />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2>Next of Kin</h2>
        <div class="form-grid">
          <div class="field">
            <label>Name</label>
            <input bind:value={nextOfKinName} />
          </div>
          <div class="field">
            <label>Relation</label>
            <input bind:value={nextOfKinRelation} />
          </div>
          <div class="field">
            <label>Contact</label>
            <input bind:value={nextOfKinContact} />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2>Mother</h2>
        <div class="form-grid">
          <div class="field">
            <label>First Name</label>
            <input bind:value={motherFirstName} />
          </div>
          <div class="field">
            <label>Surname</label>
            <input bind:value={motherSurname} />
          </div>
          <div class="field">
            <label>Email</label>
            <input bind:value={motherEmail} />
          </div>
          <div class="field">
            <label>Phone</label>
            <input bind:value={motherPhone} />
          </div>
          <div class="field">
            <label>Alt Phone</label>
            <input bind:value={motherAltPhone} />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2>Father</h2>
        <div class="form-grid">
          <div class="field">
            <label>First Name</label>
            <input bind:value={fatherFirstName} />
          </div>
          <div class="field">
            <label>Surname</label>
            <input bind:value={fatherSurname} />
          </div>
          <div class="field">
            <label>Email</label>
            <input bind:value={fatherEmail} />
          </div>
          <div class="field">
            <label>Phone</label>
            <input bind:value={fatherPhone} />
          </div>
          <div class="field">
            <label>Alt Phone</label>
            <input bind:value={fatherAltPhone} />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2>Status</h2>
        <div class="form-grid">
          <div class="field">
            <label>Active</label>
            <input type="checkbox" bind:checked={isActive} />
          </div>
        </div>
      </div>

      <div class="actions">
        <button type="submit" class="save" disabled={saving}>
          <FontAwesomeIcon icon={faSave} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button type="button" class="clear" on:click={() => goTo("Students")}
          >Cancel</button
        >
      </div>
    </form>
  {/if}
</div>

<style>
  /* Keep all your styles as-is from your original code */
  .form-page {
    padding: 2rem 1rem;
    max-width: 1100px;
    margin: 0 auto;
  }
  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    border: none;
    font-weight: 600;
    font-size: 1.1rem;
    padding: 0.5rem 1.25rem;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 1.5rem;
  }
  .back-btn:hover {
    background: #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }
  .form-section {
    background: #fff;
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  h1 {
    font-family: sans-serif;
  }

  h2 {
    margin: 0 0 1.6rem;
    color: #f97316;
    font-size: 1.45rem;
    font-family: sans-serif;
  }
  .hint {
    color: #64748b;
    font-size: 0.95rem;
    margin: -0.8rem 0 1.6rem 0;
    font-family: sans-serif;
  }
  .error {
    color: #dc2626;
    font-weight: 500;
    margin: 1rem 0;
    font-family: sans-serif;
  }
  .form-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1.6rem;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    flex: 1 1 45%;
  }
  .field.full-width {
    flex: 1 1 100%;
  }
  input,
  select {
    width: 100%;
    padding: 0.85rem 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 1rem;
    box-sizing: border-box;
  }
  input:focus,
  select:focus {
    outline: none;
    border-color: #f97316;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.18);
  }
  .actions {
    display: flex;
    gap: 1.4rem;
    margin-top: 2.8rem;
    justify-content: center;
  }
  .save {
    background: #f97316;
    color: white;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
    font-family: sans-serif;
  }
  .save:hover {
    background: #c2410c;
  }
  .save:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .clear {
    background: #e2e8f0;
    color: #334155;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
    font-family: sans-serif;
  }
  .clear:hover {
    background: #cbd5e1;
  }
  @media (max-width: 720px) {
    .form-grid {
      flex-direction: column;
    }
    .form-section {
      padding: 1.6rem;
    }
  }
</style>
