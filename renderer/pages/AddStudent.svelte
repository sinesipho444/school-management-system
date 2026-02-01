<script>
  import { faArrowLeft, faSave } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  export let goTo;

  // Required fields
  let name = "";
  let surname = "";
  let dob = "";

  // Optional fields
  let registration_date = "";
  let attendance_category = "";
  let title = "";
  let year = new Date().getFullYear();
  let initials = "";
  let gender = "";
  let race = "";
  let nationality = "";
  let id_passport = "";
  let highest_qualification = "";

  let street_number = "";
  let street_name = "";
  let town = "";
  let city = "";
  let province = "";
  let telephone = "";
  let cell = "";
  let email = "";

  let next_of_kin_name = "";
  let next_of_kin_relation = "";
  let next_of_kin_contact = "";

  let mother_first_name = "";
  let mother_surname = "";
  let mother_email = "";
  let mother_phone = "";
  let mother_alt_phone = "";

  let father_first_name = "";
  let father_surname = "";
  let father_email = "";
  let father_phone = "";
  let father_alt_phone = "";

  let saving = false;
  let error = "";

  // Function to validate all required fields
  function validateFields() {
    if (!name.trim()) return "First Name is required.";
    if (!surname.trim()) return "Surname is required.";
    if (!dob.trim()) return "Date of Birth is required.";
    if (!registration_date.trim()) return "Registration Date is required.";
    if (!attendance_category.trim()) return "Attendance Category is required.";
    if (!gender.trim()) return "Gender is required.";
    return null;
  }

  async function saveStudent() {
    const validationError = validateFields();
    if (validationError) {
      error = validationError;
      return;
    }

    saving = true;
    error = "";

    const studentData = {
      student: {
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
        highestQualification: highest_qualification || null,
        streetNumber: street_number || null,
        streetName: street_name || null,
        town: town || null,
        city: city || null,
        province: province || null,
        telephone: telephone || null,
        cell: cell || null,
        email: email || null,
        nextOfKinName: next_of_kin_name || null,
        nextOfKinRelation: next_of_kin_relation || null,
        nextOfKinContact: next_of_kin_contact || null,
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
      },
    };

    try {
      await window.api.saveStudent(studentData);
      alert("Learner saved successfully ✓");
      goTo("Students");
    } catch (err) {
      console.error(err);
      error = err.message.includes("UNIQUE constraint failed")
        ? "Duplicate value detected (email or ID). ❌"
        : "Failed to save learner ❌";
    } finally {
      saving = false;
    }
  }

  function clearForm() {
    name = surname = dob = "";
    registration_date =
      attendance_category =
      title =
      initials =
      gender =
      race =
        "";
    nationality = id_passport = highest_qualification = "";
    street_number = street_name = town = city = province = "";
    telephone = cell = email = "";
    next_of_kin_name = next_of_kin_relation = next_of_kin_contact = "";
    mother_first_name =
      mother_surname =
      mother_email =
      mother_phone =
      mother_alt_phone =
        "";
    father_first_name =
      father_surname =
      father_email =
      father_phone =
      father_alt_phone =
        "";
    error = "";
  }
</script>
  <div class="page-header">
    <h2>Add New Learner</h2>
  </div>
<div class="form-page">
  <div class="top-bar">
    <button class="btn secondary" on:click={() => goTo("Students")}>
    <FontAwesomeIcon icon={faArrowLeft} />
      Back 
    </button>
  </div>

  {#if error}
    <p class="hint">{error}</p>
  {/if}

  <form on:submit|preventDefault={saveStudent}>
    <!-- Learner Info Section -->
    <section class="form-section">
      <h2>Learner Information</h2>
      <div class="form-grid">
        <div class="field">
          <label for="registration_date">Registration Date</label>
          <input id="registration_date" type="date" bind:value={registration_date} required />
        </div>

        <div class="field">
          <label for="attendance_category">Attendance Category</label>
          <select id="attendance_category" bind:value={attendance_category} required>
            <option value="">Select</option>
            <option value="Part Time">Part Time</option>
            <option value="Full Time">Full Time</option>
            <option value="Online">Online</option>
          </select>
        </div>

        <div class="field">
          <label for="title">Title</label>
          <input id="title" placeholder="Title" bind:value={title} />
        </div>

        <div class="field">
          <label for="name">First Name</label>
          <input id="name" placeholder="First Name" bind:value={name} required />
        </div>

        <div class="field">
          <label for="surname">Surname</label>
          <input id="surname" placeholder="Surname" bind:value={surname} required />
        </div>

        <div class="field">
          <label for="initials">Initials</label>
          <span class="optional">(optional)</span>
          <input id="initials" placeholder="Initials" bind:value={initials} />
        </div>

        <div class="field">
          <label for="gender">Gender</label>
          <select id="gender" bind:value={gender} required>
            <option value="">Select</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
            <option value="O">Other</option>
          </select>
        </div>

        <div class="field">
          <label for="dob">Date of Birth</label>
          <input id="dob" type="date" bind:value={dob} required />
        </div>

        <div class="field">
          <label for="race">Race</label>
          <input id="race" placeholder="Race" bind:value={race} />
        </div>

        <div class="field">
          <label for="nationality">Nationality</label>
          <input id="nationality" placeholder="Nationality" bind:value={nationality} />
        </div>

        <div class="field">
          <label for="id_passport">ID / Passport</label>
          <input id="id_passport" placeholder="ID / Passport" bind:value={id_passport} />
        </div>

        <div class="field full-width">
          <label for="highest_qualification">Highest Qualification</label>
          <input id="highest_qualification" placeholder="Enter Highest Qualification" bind:value={highest_qualification} />
        </div>
      </div>
    </section>

    <!-- Address & Contact Section -->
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
        <div class="field">
          <label for="telephone">Telephone</label>
          <input
            id="telephone"
            placeholder="Telephone"
            bind:value={telephone}
          />
        </div>
        <div class="field">
          <label for="cell">Cell</label>
          <input id="cell" placeholder="Cell" bind:value={cell} />
        </div>
        <div class="field">
          <label for="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Email"
            bind:value={email}
          />
        </div>
      </div>
    </section>

    <!-- Next of Kin Section -->
    <section class="form-section">
      <h2>Next of Kin</h2>
      <div class="form-grid">
        <div class="field">
          <label for="next_of_kin_name">Name</label>
          <input
            id="next_of_kin_name"
            placeholder="Name"
            bind:value={next_of_kin_name}
          />
        </div>
        <div class="field">
          <label for="next_of_kin_relation">Relation</label>
          <input
            id="next_of_kin_relation"
            placeholder="Relation"
            bind:value={next_of_kin_relation}
          />
        </div>
        <div class="field">
          <label for="next_of_kin_contact">Contact</label>
          <input
            id="next_of_kin_contact"
            placeholder="Contact"
            bind:value={next_of_kin_contact}
          />
        </div>
      </div>
    </section>

    <!-- Mother Details Section -->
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

    <!-- Father Details Section -->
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
        {saving ? "Saving..." : "Save Learner"}
      </button>
      <button type="button" class="clear" on:click={clearForm}>Clear</button>
    </div>
  </form>
</div>

<style>
  :root {
    --bg-card: #ffffff;
    --primary: #f97316;
    --primary-dark: #c2410c;
    --accent: #3b82f6;
    --text: #0f172a;
    --muted: #64748b;
    --border: #e2e8f0;
  }

  .form-page {
    padding: 2rem 1rem;
    max-width: 1100px;
    margin: 0 auto;
  }

    .top-bar {
    margin-bottom: 1rem;
  }

  .form-section {
    background: var(--bg-card);
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    border: 1px solid var(--border);
    background: #ffffff !important;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  .page-header {
    background: #ffffff;
    padding: 1rem 1.25rem;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
    margin-bottom: 1.25rem;
  }

  .page-header h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 600;
    color: #111827;
    font-family: system-ui, sans-serif;
  }

  label {
    font-family: system-ui, sans-serif;
    font-weight: 600;
  }

  h2 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: #1f2937;
    padding-left: 0.5rem;
    border-left: 4px solid #ea580c;
    margin-bottom: 2rem;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    background: #374151;
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }

  .btn.secondary {
    background: transparent;
    color: #111827;
    font-weight: 600;
  }

  .btn.secondary:hover {
    background: #ffffff;
  }


  .hint {
    color: var(--muted);
    font-size: 0.95rem;
    margin: -0.8rem 0 1.6rem 0;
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

  .optional {
    font-size: 0.82rem;
    color: var(--muted);
    font-weight: normal;
    display: inline-block;
    margin-left: 0.25rem;
  }

  input,
  select {
    width: 100%;
    padding: 0.85rem 1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 1rem;
    box-sizing: border-box;
  }

  input:focus,
  select:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.18);
  }

  .actions {
    display: flex;
    gap: 1.4rem;
    margin-top: 2.8rem;
    justify-content: center;
  }

  .save {
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
  }
  .save:hover {
    background: var(--primary-dark);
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
