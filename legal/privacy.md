# Privacy Policy (Template - Pending Lawyer Review)

**Last updated:** October 3, 2026  
**Jurisdiction:** Republic of India (Digital Personal Data Protection Act, 2023 - DPDP Act compliant framework)

> **Notice:** This document is a preliminary privacy policy template developed for **SkillGap AI** (referred to herein as "we", "our", or "the Platform"). It is designated **PENDING INDEPENDENT LEGAL COUNSEL REVIEW** and should be tailored by licensed legal professionals prior to formal enterprise commercial deployment.

---

### 1. Introduction & Commitment to Data Protection
SkillGap AI operates a personal competency operating system dedicated to assessing skills, identifying competency gaps, and providing actionable learning guidance. We respect your fundamental right to informational privacy. In compliance with the **Digital Personal Data Protection Act, 2023 ("DPDP Act")** and applicable Indian data protection principles, this Privacy Policy explains what data we collect, how it is processed, your statutory rights as a Data Principal, and our strict safeguards.

---

### 2. Adults-Only Policy (Strict Age Gate: 18+)
Under Section 9 of the DPDP Act, special obligations apply to processing personal data of children. **SkillGap AI is exclusively intended for individuals who are at least 18 years of age.** We do not knowingly solicit, collect, or process personal data from any person below the age of 18. Upon registration, users must provide explicit affirmative confirmation that they are 18 years of age or older. Accounts discovered to belong to minors will be terminated immediately along with permanent erasure of associated data.

---

### 3. Data We Collect (Data Minimization)
We adhere to the principle of purpose limitation and collect only data strictly necessary to deliver the competency assessment experience:
- **Account Credentials:** Name, email address, password hash, and OAuth authentication tokens (via Google OAuth / Supabase Auth).
- **Competency & Assessment Telemetry:** Target skills, career/learning goals, self-assessed proficiency levels, answers submitted during assessments, open-ended problem responses, and system-calculated competency scores.
- **Consent Logs:** Time-stamped records of terms and privacy policy versions accepted during sign-up or policy updates.
- **Technical Session Data:** Strictly essential session cookies, device viewport dimensions (to render charts responsively), and minimal server diagnostic logs for rate limiting and fraud prevention. We do not use third-party behavioral advertising trackers or tracking pixels.

---

### 4. Third-Party AI Model Processing (Crucial Disclosure)
SkillGap AI leverages third-party Large Language Model APIs (including **Google AI Studio / Gemini API** and **Groq Cloud API**) to generate competency frameworks, evaluate subjective responses against deterministic rubrics, and assemble customized learning guides.
- **Anonymization & Zero PII Transmission:** We strictly sanitize all AI prompt payloads on our backend server. Your name, email address, user ID, IP address, and account identifiers are **NEVER transmitted to third-party AI providers**.
- **Free-Tier Model Terms Warning:** Certain free-tier AI API offerings may retain prompt text in anonymized logs according to provider terms of service. **You are explicitly instructed not to enter sensitive personal data, proprietary enterprise code, trade secrets, financial records, or confidential information into any assessment or free-text input box.**

---

### 5. Purpose of Processing
Your personal data is processed solely for the following specified lawful purposes:
1. Authenticating your identity and maintaining your personalized learning account.
2. Generating competency maps, questions, rubric evaluations, and gap analyses.
3. Calculating competency trajectories over time and measuring skill improvement.
4. Monitoring system health, mitigating free-tier quota exhaustion, and securing infrastructure.

---

### 6. Your Rights as a Data Principal under the DPDP Act
You possess comprehensive statutory rights regarding your personal data:
- **Right to Access Information:** You may review a summary of your personal data and processing activities.
- **Right to Correction & Updating:** You may modify inaccurate or outdated profile details at any time in your Settings.
- **Right to Data Portability ("Download My Data"):** You can download a complete, machine-readable JSON export of your profile, assessments, scores, and generated learning guides directly from your Settings.
- **Right to Erasure / Deletion ("Delete My Account"):** You have the irrevocable right to delete your account and all associated assessment records, scores, and cached guides. Deletion takes effect immediately and purges records across all active database tables.
- **Right of Grievance Redressal:** You have the right to register complaints regarding data processing with our designated Grievance Officer.
- **Right to Nominate:** In the event of incapacity or death, you may designate a nominee to exercise data principal rights in accordance with rules framed under the DPDP Act.

---

### 7. Data Retention & Security Measures
- **Storage Location:** Data is stored within enterprise-grade Postgres databases hosted in secure cloud availability zones supporting standard encryption at rest (AES-256) and in transit (TLS 1.3).
- **Row Level Security (RLS):** Database queries are governed by rigorous PostgreSQL Row Level Security policies ensuring no user can access or query another user's assessment records.
- **Retention Schedule:** Active account records are retained until you request account deletion. Inactive accounts may be purged after 24 months of total dormancy following email notification.

---

### 8. Designated Grievance Officer & Contact Information
In accordance with Section 8(10) of the DPDP Act and Rule 3(2) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, the contact information of our designated Grievance Officer is provided below:

- **Entity Name:** [Company / Legal Entity Name Pending Incorporation]
- **Attention:** Grievance Redressal Officer - Data Protection
- **Official Grievance Email:** `grievance@skillgap.ai` (or `support@skillgap.ai`)
- **Postal Address:** [Tower B, Tech Innovation Park, Bengaluru, Karnataka, 560103, India]
- **Response Timeline:** We acknowledge all formal grievances within forty-eight (48) hours and aim to resolve them within thirty (30) calendar days from receipt.
