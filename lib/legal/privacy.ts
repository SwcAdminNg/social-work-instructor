import type { LegalDoc } from "./types";

// SWCL Privacy Policy. The same text covers both SWCL websites; keep the copies in ng, instructor and com in step.
export const privacyPolicy: LegalDoc = {
  updated: "15 December 2026",
  updatedIso: "2026-12-15",
  title: "Privacy Policy",
  parts: [
    {
      id: "privacy",
      title: "Privacy Policy",
      intro: [
        "Applies to: The SWCL corporate website (socialwork-consultancy.com) and the Social Work Nigeria learning platform (socialworknigeria.org), including its student, instructor and management portals."
      ],
      sections: [
        {
          id: "about-this-policy",
          title: "1. About This Policy",
          blocks: [
            "Social Work Consultancy Ltd. (“SWCL”, “we”, “us” or “our”) is a Nigerian company providing training, research, consultancy, policy and advocacy services for social work and social services. We run two websites:",
            {
              list: [
                "socialwork-consultancy.com, our corporate website for consultancy, research, policy and partnership enquiries.",
                "socialworknigeria.org, our e-learning platform for learners, instructors and course developers."
              ]
            },
            "This policy explains what personal data we collect through these websites, why we collect it, how we protect it and what rights you have. We process personal data in line with the Nigeria Data Protection Act 2023 (NDPA) and the General Application and Implementation Directive 2025 (GAID) issued by the Nigeria Data Protection Commission (NDPC).",
            "SWCL is the data controller for the personal data described in this policy. Our contact details are in section 13."
          ]
        },
        {
          id: "the-personal-data-we-collect",
          title: "2. The Personal Data We Collect",
          blocks: [
            {
              table: {
                head: [
                  "Who you are",
                  "Data we may collect"
                ],
                rows: [
                  [
                    "Website visitors and enquirers",
                    "Name, email address, phone number, organisation, role and the content of your message when you contact us or fill in a form"
                  ],
                  [
                    "Learners",
                    "Name, email address, password, phone number if provided, country or location, course enrolments, progress, quiz and assessment results, certificates, messages and posts in cohorts, chats and discussions, and support requests"
                  ],
                  [
                    "Instructors, tutors and course developers",
                    "Name, contact details, CV, qualifications and professional background, biography, role and permissions, and the course content and materials you create or upload"
                  ],
                  [
                    "Advisory Board members and practitioners",
                    "Name, contact details, CV, areas of expertise and interest, availability and your responses to our interest forms"
                  ],
                  [
                    "Event and conference contacts",
                    "Name, organisation, role, email address, phone number and the interests you shared with us at the event"
                  ],
                  [
                    "Payments",
                    "Payment reference, amount, date and status of payment. Payments are handled by our payment provider. We do not see or store your full card details."
                  ],
                  [
                    "Technical data",
                    "IP address, device and browser type, pages visited, time spent, login records and error logs, collected through cookies and similar technologies"
                  ]
                ]
              }
            },
            "We do not ask for sensitive personal data such as health, religious or political information. If you choose to share something of this kind, for example an accessibility need, we will handle it with extra care and use it only for the purpose you gave it for."
          ]
        },
        {
          id: "why-we-use-your-data",
          title: "3. Why We Use Your Data",
          blocks: [
            {
              table: {
                head: [
                  "Purpose",
                  "Examples",
                  "Lawful basis"
                ],
                rows: [
                  [
                    "Providing our services and your account",
                    "Creating and managing your account, enrolling you in courses, tracking progress, issuing certificates, running live classes",
                    "Performance of a contract"
                  ],
                  [
                    "Responding to you",
                    "Answering enquiries, support requests and partnership discussions",
                    "Our legitimate interests, or steps taken at your request"
                  ],
                  [
                    "Payments and records",
                    "Processing course payments, keeping financial records",
                    "Performance of a contract and legal obligations"
                  ],
                  [
                    "Improving and securing our websites",
                    "Fixing errors, reviewing usage, preventing misuse and fraud",
                    "Our legitimate interests"
                  ],
                  [
                    "Sharing news, courses and opportunities",
                    "Sending updates about courses, events and SWCL services",
                    "Your consent, which you can withdraw at any time"
                  ],
                  [
                    "Advisory Board and practitioner engagement",
                    "Assessing interests and expertise, and agreeing roles",
                    "Your consent and steps taken at your request"
                  ],
                  [
                    "Meeting legal duties",
                    "Responding to lawful requests from authorities, complying with the law",
                    "Legal obligation"
                  ]
                ]
              }
            },
            "We do not sell your personal data."
          ]
        },
        {
          id: "learning-platform-community-chats-and-live-classes",
          title: "4. Learning Platform: Community, Chats and Live Classes",
          blocks: [
            {
              list: [
                "Messages, posts and contributions you make in cohorts, chats and discussions may be seen by other learners, instructors and administrators.",
                "Live classes are delivered with live-class software. If a session is to be recorded, we will tell you beforehand.",
                "Please do not post or upload information that identifies a real child, client or service user. Use fictional or fully anonymised examples in assignments, discussions and course materials."
              ]
            }
          ]
        },
        {
          id: "cookies-and-similar-technologies",
          title: "5. Cookies and Similar Technologies",
          blocks: [
            "We use cookies and similar tools to keep you signed in, remember your preferences, keep our websites secure and understand how they are used. Essential cookies are needed for the websites to work. Where we use analytics or other non-essential cookies, we do so with your consent, and you can change your choice at any time through your browser settings or the cookie notice on our websites."
          ]
        },
        {
          id: "who-we-share-your-data-with",
          title: "6. Who We Share Your Data With",
          blocks: [
            "We share personal data only where needed and only with:",
            {
              list: [
                "Service providers that help us run our services, such as our payment provider (Paystack), hosting and security providers, email and communication tools, and live-class software.",
                "Instructors and administrators on the learning platform, who see the information needed to teach, support and assess you.",
                "Professional advisers, such as accountants and lawyers, under a duty of confidentiality.",
                "Authorities, where the law requires it or to protect rights and safety.",
                "Partners and others, only where you have agreed, for example when you ask us to introduce you or to publish your profile."
              ]
            },
            "We require our service providers to protect your data and use it only on our instructions."
          ]
        },
        {
          id: "transfers-outside-nigeria",
          title: "7. Transfers Outside Nigeria",
          blocks: [
            "Some of our service providers may store or process data outside Nigeria. Where this happens, we take steps to ensure that your data receives an adequate level of protection, as the NDPA requires."
          ]
        },
        {
          id: "how-long-we-keep-your-data",
          title: "8. How Long We Keep Your Data",
          blocks: [
            "We keep personal data only for as long as needed for the purposes in this policy, and for as long as the law requires, for example for accounting and tax records. When data is no longer needed, we delete it or make it anonymous. If you ask us to close your account, we will remove or anonymise your data unless we must keep it by law."
          ]
        },
        {
          id: "how-we-protect-your-data",
          title: "9. How We Protect Your Data",
          blocks: [
            "We use appropriate technical and organisational measures to protect personal data, including secure connections, role-based access limits so that people see only what they need, restricted administrator access and regular review of accounts and permissions. No system is completely secure, so please keep your password confidential.",
            "If a personal data breach occurs that is likely to put your rights and freedoms at risk, we will notify the NDPC within 72 hours of becoming aware of it. Where there is a high risk to you, we will also tell you promptly."
          ]
        },
        {
          id: "your-rights",
          title: "10. Your Rights",
          blocks: [
            "Under Nigerian data protection law, you have the right to:",
            {
              list: [
                "Be informed about how we use your data and ask for a copy of it.",
                "Ask us to correct inaccurate or incomplete data.",
                "Ask us to delete your data, or restrict how we use it, in certain circumstances.",
                "Object to processing based on our legitimate interests or used for direct marketing.",
                "Receive your data in a commonly used format and ask us to pass it to another provider, where this applies.",
                "Withdraw your consent at any time. This will not affect processing done before you withdrew it.",
                "Not be subject to a decision based solely on automated processing that has a significant effect on you."
              ]
            },
            "To use any of these rights, contact us using the details in section 13. We may need to verify your identity first, and we will respond within a reasonable time and in line with the law."
          ]
        },
        {
          id: "children",
          title: "11. Children",
          blocks: [
            "Our learning platform is intended for users aged 18 and over. We do not knowingly collect personal data from children without the consent of a parent or guardian. If you believe a child has given us personal data without that consent, please contact us and we will delete it."
          ]
        },
        {
          id: "links-to-other-websites-and-changes-to-this-policy",
          title: "12. Links to Other Websites and Changes to This Policy",
          blocks: [
            "Our websites may link to other websites, which have their own privacy practices. We are not responsible for them, so please read their policies.",
            "We may update this policy from time to time. We will post the updated version on our websites with a new “last updated” date, and we will tell you of significant changes where required."
          ]
        },
        {
          id: "contact-us-and-complaints",
          title: "13. Contact Us and Complaints",
          blocks: [
            {
              table: {
                rows: [
                  [
                    "Company",
                    "Social Work Consultancy Ltd. (SWCL)"
                  ],
                  [
                    "Address",
                    "Flat C3, Okonkwo Estate, Jos, Plateau State."
                  ],
                  [
                    "Corporate website enquiries",
                    "info@socialwork-consultancy.com"
                  ],
                  [
                    "Learning platform enquiries",
                    "support@socialworknigeria.org"
                  ],
                  [
                    "Phone",
                    "+234 803 447 1063"
                  ]
                ]
              }
            },
            "If you are unhappy with how we have handled your data, please contact us first so that we can try to put things right."
          ]
        }
      ]
    }
  ]
};
