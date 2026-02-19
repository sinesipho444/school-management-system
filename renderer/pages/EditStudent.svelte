<script>
  import { onMount } from "svelte";
  import { faArrowLeft, faSave } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let studentId;
  export let goTo;

  /* ── Learner Info ── */
  let name = "";
  let surname = "";
  let dob = "";
  let registration_date = "";
  let attendance_category = "";
  let title = "";
  let year = new Date().getFullYear();
  let initials = "";
  let gender = "";
  let race = "";
  let nationality = "";
  let id_passport = "";
  let home_language = "";
  let highest_qualification = "";
  let previous_grade = "";
  let previous_school = "";

  /* ── Address & Contact ── */
  let street_number = "";
  let street_name = "";
  let town = "";
  let city = "";
  let province = "";
  let postal_address = "";
  let telephone = "";
  let cell = "";
  let email = "";

  /* ── Next of Kin ── */
  let next_of_kin_name = "";
  let next_of_kin_relation = "";
  let next_of_kin_contact = "";

  /* ── Party Responsible ── */
  let party_responsible = "";

  /* ── Mother ── */
  let mother_first_name = "";
  let mother_surname = "";
  let mother_email = "";
  let mother_phone = "";
  let mother_alt_phone = "";

  /* ── Father ── */
  let father_first_name = "";
  let father_surname = "";
  let father_email = "";
  let father_phone = "";
  let father_alt_phone = "";

  let saving = false;
  let loading = true;
  let error = "";
  let studentDbId = null;

  const str = (v) => (v === null || v === undefined ? "" : String(v));

  onMount(async () => {
    try {
      const student = await window.api.getStudentById(studentId);
      if (!student) {
        error = "Student not found";
        loading = false;
        return;
      }

      studentDbId = student.id;
      registration_date = str(student.registration_date);
      attendance_category = str(student.attendance_category);
      title = str(student.title);
      year = student.year || new Date().getFullYear();
      surname = str(student.surname);
      name = str(student.name);
      initials = str(student.initials);
      gender = str(student.gender);
      dob = str(student.dob);
      id_passport = str(student.id_passport);
      nationality = str(student.nationality);
      home_language = str(student.home_language);
      race = str(student.race);
      previous_grade = str(student.previous_grade);
      previous_school = str(student.previous_school);
      highest_qualification = str(student.highest_qualification);
      street_number = str(student.street_number);
      street_name = str(student.street_name);
      town = str(student.town);
      city = str(student.city);
      province = str(student.province);
      postal_address = str(student.postal_address);
      telephone = str(student.telephone);
      cell = str(student.cell);
      email = str(student.email);
      next_of_kin_name = str(student.next_of_kin_name);
      next_of_kin_relation = str(student.next_of_kin_relation);
      next_of_kin_contact = str(student.next_of_kin_contact);
      party_responsible = str(student.party_responsible);
      mother_first_name = str(student.mother_first_name);
      mother_surname = str(student.mother_surname);
      mother_email = str(student.mother_email);
      mother_phone = str(student.mother_phone);
      mother_alt_phone = str(student.mother_alt_phone);
      father_first_name = str(student.father_first_name);
      father_surname = str(student.father_surname);
      father_email = str(student.father_email);
      father_phone = str(student.father_phone);
      father_alt_phone = str(student.father_alt_phone);
    } catch (e) {
      console.error("Failed to load student:", e);
      error = "Failed to load student";
    } finally {
      loading = false;
    }
  });

  function validateFields() {
    if (!name.trim()) return "First Name is required.";
    if (!surname.trim()) return "Surname is required.";
    if (!dob.trim()) return "Date of Birth is required.";
    return null;
  }

  async function saveChanges() {
    const validationError = validateFields();
    if (validationError) {
      error = validationError;
      return;
    }

    saving = true;
    error = "";

    const studentData = {
      student: {
        id: studentDbId,
        registrationDate: registration_date || null,
        attendanceCategory: attendance_category || null,
        title: title || null,
        year,
        name,
        surname,
        initials: initials || null,
        gender: gender || null,
        race: race || null,
        dob,
        nationality: nationality || null,
        idPassport: id_passport || null,
        homeLanguage: home_language || null,
        highestQualification: highest_qualification || null,
        previousGrade: previous_grade || null,
        previousSchool: previous_school || null,
        streetNumber: street_number || null,
        streetName: street_name || null,
        town: town || null,
        city: city || null,
        province: province || null,
        postalAddress: postal_address || null,
        telephone: telephone || null,
        cell: cell || null,
        email: email || null,
        nextOfKinName: next_of_kin_name || null,
        nextOfKinRelation: next_of_kin_relation || null,
        nextOfKinContact: next_of_kin_contact || null,
        partyResponsible: party_responsible || null,
        motherFirstName: mother_first_name || null,
        motherSurname: mother_surname || null,
        motherEmail: mother_email || null,
        motherPhone: mother_phone || null,
        motherAltPhone: mother_alt_phone || null,
        fatherFirstName: father_first_name || null,
        fatherSurname: father_surname || null,
        fatherEmail: father_email || null,
        fatherPhone: father_phone || null,
        fatherAltPhone: father_alt_phone || null,
        isActive: 1,
      },
    };

    try {
      await window.api.updateStudent(studentData);
      alert("Learner updated successfully ✓");
      goTo("StudentDetail", { studentId });
    } catch (err) {
      console.error(err);
      error = err.message?.includes("UNIQUE constraint failed")
        ? "Duplicate value detected (email or ID). ❌"
        : "Failed to update learner ❌";
    } finally {
      saving = false;
    }
  }
</script>

<div class="form-page">
  <div class="top-bar">
    <button
      class="btn secondary"
      on:click={() => goTo("StudentDetail", { studentId })}
    >
      <FontAwesomeIcon icon={faArrowLeft} /> Back
    </button>
  </div>

  <div class="page-header">
    <h2>Edit Learner</h2>
  </div>

  {#if loading}
    <p class="state-msg">Loading student…</p>
  {:else if error && !saving}
    <p class="state-msg error">{error}</p>
  {:else}
    {#if error}
      <p class="inline-error">{error}</p>
    {/if}

    <form on:submit|preventDefault={saveChanges}>
      <!-- ══ LEARNER INFORMATION ══ -->
      <section class="form-section">
        <h2>Learner Information</h2>
        <div class="form-grid">
          <div class="field">
            <label for="registration_date">Registration Date</label>
            <input
              id="registration_date"
              type="date"
              bind:value={registration_date}
            />
          </div>

          <div class="field">
            <label for="attendance_category">Attendance Category</label>
            <select id="attendance_category" bind:value={attendance_category}>
              <option value="">Select</option>
              <option value="Part Time">Part Time</option>
              <option value="Full Time">Full Time</option>
              <option value="Online">Online</option>
            </select>
          </div>

          <div class="field">
            <label for="title">Title</label>
            <input
              id="title"
              placeholder="e.g. Mr / Ms / Dr"
              bind:value={title}
            />
          </div>

          <div class="field">
            <label for="surname">Surname <span class="req">*</span></label>
            <input
              id="surname"
              placeholder="Surname"
              bind:value={surname}
              required
            />
          </div>

          <div class="field">
            <label for="name">First Name(s) <span class="req">*</span></label>
            <input
              id="name"
              placeholder="First Name(s)"
              bind:value={name}
              required
            />
          </div>

          <div class="field">
            <label for="initials">Initials</label>
            <input
              id="initials"
              placeholder="e.g. T.K."
              bind:value={initials}
            />
          </div>

          <div class="field">
            <label for="gender">Gender</label>
            <select id="gender" bind:value={gender}>
              <option value="">Select</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="O">Other</option>
            </select>
          </div>

          <div class="field">
            <label for="dob">Date of Birth <span class="req">*</span></label>
            <input id="dob" type="date" bind:value={dob} required />
          </div>

          <div class="field">
            <label for="id_passport">ID / Passport No.</label>
            <input
              id="id_passport"
              placeholder="ID or Passport Number"
              bind:value={id_passport}
            />
          </div>

          <div class="field">
            <label for="nationality">Nationality</label>
            <input
              id="nationality"
              placeholder="Nationality"
              bind:value={nationality}
            />
          </div>

          <div class="field">
            <label for="home_language">Home Language</label>
            <input
              id="home_language"
              placeholder="Home Language"
              bind:value={home_language}
            />
          </div>

          <div class="field">
            <label for="race">Race</label>
            <input id="race" placeholder="Race" bind:value={race} />
          </div>

          <div class="field">
            <label for="previous_grade">Previous Grade</label>
            <input
              id="previous_grade"
              placeholder="e.g. Grade 11"
              bind:value={previous_grade}
            />
          </div>

          <div class="field">
            <label for="previous_school">Previous School / College</label>
            <input
              id="previous_school"
              placeholder="Previous School or College"
              bind:value={previous_school}
            />
          </div>

          <div class="field full-width">
            <label for="highest_qualification">Highest Qualification</label>
            <input
              id="highest_qualification"
              placeholder="Highest Qualification"
              bind:value={highest_qualification}
            />
          </div>
        </div>
      </section>

      <!-- ══ ADDRESS & CONTACT ══ -->
      <section class="form-section">
        <h2>Address & Contact</h2>
        <div class="form-grid">
          <div class="field">
            <label for="street_number">Street Number</label>
            <input
              id="street_number"
              placeholder="Street Number"
              bind:value={street_number}
            />
          </div>

          <div class="field">
            <label for="street_name">Street Name</label>
            <input
              id="street_name"
              placeholder="Street Name"
              bind:value={street_name}
            />
          </div>

          <div class="field">
            <label for="town">Town</label>
            <input id="town" placeholder="Town" bind:value={town} />
          </div>

          <div class="field">
            <label for="city">City</label>
            <input id="city" placeholder="City" bind:value={city} />
          </div>

          <div class="field">
            <label for="province">Province</label>
            <input id="province" placeholder="Province" bind:value={province} />
          </div>

          <div class="field full-width">
            <label for="postal_address">Postal Address</label>
            <input
              id="postal_address"
              placeholder="Postal Address (if different from residential)"
              bind:value={postal_address}
            />
          </div>

          <div class="field">
            <label for="telephone">Telephone (Home)</label>
            <input
              id="telephone"
              placeholder="Tel (Home)"
              bind:value={telephone}
            />
          </div>

          <div class="field">
            <label for="cell">Cell</label>
            <input id="cell" placeholder="Cell" bind:value={cell} />
          </div>

          <div class="field">
            <label for="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="Email"
              bind:value={email}
            />
          </div>
        </div>
      </section>

      <!-- ══ NEXT OF KIN ══ -->
      <section class="form-section">
        <h2>Next of Kin</h2>
        <div class="form-grid">
          <div class="field">
            <label for="next_of_kin_name">Name</label>
            <input
              id="next_of_kin_name"
              placeholder="Full Name"
              bind:value={next_of_kin_name}
            />
          </div>

          <div class="field">
            <label for="next_of_kin_relation">Relation</label>
            <input
              id="next_of_kin_relation"
              placeholder="e.g. Parent / Sibling"
              bind:value={next_of_kin_relation}
            />
          </div>

          <div class="field">
            <label for="next_of_kin_contact">Contact</label>
            <input
              id="next_of_kin_contact"
              placeholder="Contact Number"
              bind:value={next_of_kin_contact}
            />
          </div>
        </div>
      </section>

      <!-- ══ PARTY RESPONSIBLE ══ -->
      <section class="form-section">
        <h2>Party Responsible for Fees</h2>
        <div class="form-grid">
          <div class="field full-width">
            <label>Who is responsible for fees?</label>
            <div class="radio-group">
              {#each ["Parent", "Guardian", "Self Sponsored", "Other"] as option}
                <label class="radio-label">
                  <input
                    type="radio"
                    bind:group={party_responsible}
                    value={option}
                  />
                  {option}
                </label>
              {/each}
            </div>
          </div>
        </div>
      </section>

      <!-- ══ MOTHER DETAILS ══ -->
      <section class="form-section">
        <h2>Mother Details</h2>
        <div class="form-grid">
          <div class="field">
            <label for="mother_first_name">First Name</label>
            <input
              id="mother_first_name"
              placeholder="First Name"
              bind:value={mother_first_name}
            />
          </div>

          <div class="field">
            <label for="mother_surname">Surname</label>
            <input
              id="mother_surname"
              placeholder="Surname"
              bind:value={mother_surname}
            />
          </div>

          <div class="field">
            <label for="mother_email">Email</label>
            <input
              id="mother_email"
              type="email"
              placeholder="Email"
              bind:value={mother_email}
            />
          </div>

          <div class="field">
            <label for="mother_phone">Phone</label>
            <input
              id="mother_phone"
              placeholder="Phone"
              bind:value={mother_phone}
            />
          </div>

          <div class="field">
            <label for="mother_alt_phone">Alt Phone</label>
            <input
              id="mother_alt_phone"
              placeholder="Alt Phone"
              bind:value={mother_alt_phone}
            />
          </div>
        </div>
      </section>

      <!-- ══ FATHER DETAILS ══ -->
      <section class="form-section">
        <h2>Father Details</h2>
        <div class="form-grid">
          <div class="field">
            <label for="father_first_name">First Name</label>
            <input
              id="father_first_name"
              placeholder="First Name"
              bind:value={father_first_name}
            />
          </div>

          <div class="field">
            <label for="father_surname">Surname</label>
            <input
              id="father_surname"
              placeholder="Surname"
              bind:value={father_surname}
            />
          </div>

          <div class="field">
            <label for="father_email">Email</label>
            <input
              id="father_email"
              type="email"
              placeholder="Email"
              bind:value={father_email}
            />
          </div>

          <div class="field">
            <label for="father_phone">Phone</label>
            <input
              id="father_phone"
              placeholder="Phone"
              bind:value={father_phone}
            />
          </div>

          <div class="field">
            <label for="father_alt_phone">Alt Phone</label>
            <input
              id="father_alt_phone"
              placeholder="Alt Phone"
              bind:value={father_alt_phone}
            />
          </div>
        </div>
      </section>

      <div class="actions">
        <button type="submit" class="save" disabled={saving}>
          <FontAwesomeIcon icon={faSave} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button
          type="button"
          class="cancel"
          on:click={() => goTo("StudentDetail", { studentId })}
        >
          Cancel
        </button>
      </div>
    </form>
  {/if}
</div>

<style>
  :root {
    --primary: #f97316;
    --primary-dark: #c2410c;
    --border: #e2e8f0;
    --muted: #64748b;
  }

  .form-page {
    padding: 2rem 1rem;
    max-width: 1100px;
    margin: 0 auto;
  }

  .top-bar {
    margin-bottom: 1rem;
  }

  .page-header {
    padding: 1rem 1.25rem;
    margin-bottom: 1.25rem;
  }

  .page-header h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 600;
    color: #111827;
    font-family: system-ui, sans-serif;
  }

  .form-section {
    background: #ffffff;
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    border: 1px solid var(--border);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  h2 {
    margin: 0 0 2rem 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: #1f2937;
    padding-left: 0.5rem;
    border-left: 3px solid var(--primary);
    font-family: system-ui, sans-serif;
  }

  label {
    font-family: system-ui, sans-serif;
    font-weight: 600;
    font-size: 0.9rem;
    color: #374151;
  }

  .req {
    color: #dc2626;
  }

  .state-msg {
    text-align: center;
    padding: 3rem;
    color: #6b7280;
    font-size: 1rem;
  }
  .state-msg.error {
    color: #dc2626;
    font-weight: 600;
  }

  .inline-error {
    color: #dc2626;
    font-size: 0.95rem;
    margin: 0 0 1rem 0;
    padding: 0.75rem 1rem;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 8px;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }

  .btn.secondary {
    background: transparent;
    color: #111827;
  }
  .btn.secondary:hover {
    background: #f3f4f6;
  }

  .form-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1.4rem;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    flex: 1 1 45%;
  }

  .field.full-width {
    flex: 1 1 100%;
  }

  input,
  select {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 0.95rem;
    box-sizing: border-box;
    font-family: system-ui, sans-serif;
    color: #111827;
    background: white;
  }

  input:focus,
  select:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.15);
  }

  .radio-group {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 0.25rem;
  }

  .radio-label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-weight: 500;
    font-size: 0.95rem;
    cursor: pointer;
    color: #374151;
    padding: 0.55rem 1.1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    transition: all 0.15s;
  }

  .radio-label:has(input:checked) {
    border-color: var(--primary);
    background: #fff7ed;
    color: var(--primary-dark);
  }

  .radio-label input[type="radio"] {
    width: auto;
    padding: 0;
    accent-color: var(--primary);
  }

  .actions {
    display: flex;
    gap: 1.4rem;
    margin-top: 2.8rem;
    justify-content: center;
  }

  .save {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
  }
  .save:hover:not(:disabled) {
    background: var(--primary-dark);
  }
  .save:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .cancel {
    background: #e2e8f0;
    color: #334155;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
  }
  .cancel:hover {
    background: #cbd5e1;
  }

  @media (max-width: 720px) {
    .form-grid {
      flex-direction: column;
    }
    .form-section {
      padding: 1.4rem;
    }
    .radio-group {
      flex-direction: column;
    }
  }
</style>
