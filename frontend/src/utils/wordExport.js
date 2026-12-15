import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun
} from "docx";

const normalizeUrl = (url = "") => {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const sectionHeading = (title, accentHex = "1E3A8A") =>
  new Paragraph({
    spacing: { before: 200, after: 80 },
    border: {
      bottom: {
        color: accentHex,
        space: 3,
        style: BorderStyle.SINGLE,
        size: 8
      }
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 22,
        color: accentHex,
        font: "Calibri"
      })
    ]
  });

const splitLinesToParagraphs = (text = "") =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const isBullet = /^[-•*]\s+/.test(line);
      const cleanLine = isBullet ? line.replace(/^[-•*]\s+/, "") : line;
      return new Paragraph({
        spacing: { before: 20, after: 40 },
        bullet: isBullet ? { level: 0 } : undefined,
        children: [
          new TextRun({
            text: cleanLine,
            size: 20,
            color: "1F2937",
            font: "Calibri"
          })
        ]
      });
    });

const buildHeaderRow = (leftBold, leftSub, rightText, linkUrl) => {
  const children = [
    new TextRun({ text: leftBold, bold: true, size: 22, color: "111827", font: "Calibri" })
  ];
  if (leftSub) {
    children.push(
      new TextRun({ text: ` — ${leftSub}`, italics: true, size: 20, color: "4B5563", font: "Calibri" })
    );
  }
  const normalized = normalizeUrl(linkUrl);
  if (normalized) {
    children.push(new TextRun({ text: "  ", size: 20, font: "Calibri" }));
    children.push(
      new ExternalHyperlink({
        link: normalized,
        children: [
          new TextRun({
            text: "Certificate ↗",
            style: "Hyperlink",
            size: 18,
            color: "2563EB",
            underline: {},
            font: "Calibri"
          })
        ]
      })
    );
  }
  if (rightText) {
    children.push(new TextRun({ text: `\t${rightText}`, size: 19, color: "6B7280", font: "Calibri" }));
  }

  return new Paragraph({
    spacing: { before: 100, after: 30 },
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
    children
  });
};

const buildResumeChildren = (resumeData, accentHex) => {
  const {
    personalInfo = {},
    summary = "",
    experience = [],
    certifications = [],
    education = [],
    projects = [],
    skills = []
  } = resumeData;

  const docChildren = [];

  docChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: personalInfo.fullName || "Your Name",
          bold: true,
          size: 36,
          color: "111827",
          font: "Calibri"
        })
      ]
    })
  );

  if (personalInfo.jobTitle) {
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 },
        children: [
          new TextRun({
            text: personalInfo.jobTitle,
            size: 22,
            color: accentHex,
            bold: true,
            font: "Calibri"
          })
        ]
      })
    );
  }

  const contactParts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.address,
    personalInfo.linkedin,
    personalInfo.github
  ].filter((v) => v && v.trim());

  if (contactParts.length > 0) {
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 140 },
        children: [
          new TextRun({
            text: contactParts.join("  •  "),
            size: 18,
            color: "4B5563",
            font: "Calibri"
          })
        ]
      })
    );
  }

  if (summary?.trim()) {
    docChildren.push(sectionHeading("Professional Summary", accentHex));
    docChildren.push(...splitLinesToParagraphs(summary));
  }

  if (experience.length > 0) {
    docChildren.push(sectionHeading("Work Experience", accentHex));
    experience.forEach((exp) => {
      const dates = [exp.startDate, exp.endDate].filter(Boolean).join(" – ");
      docChildren.push(
        buildHeaderRow(exp.role || "Role", exp.company || "Company", dates, exp.certificateLink)
      );
      if (exp.description) docChildren.push(...splitLinesToParagraphs(exp.description));
    });
  }

  if (certifications.length > 0) {
    docChildren.push(sectionHeading("Training & Certifications", accentHex));
    certifications.forEach((cert) => {
      docChildren.push(
        buildHeaderRow(
          cert.title || "Training / Certification",
          cert.issuer || "",
          cert.date || "",
          cert.certificateLink
        )
      );
      if (cert.description) docChildren.push(...splitLinesToParagraphs(cert.description));
    });
  }

  if (projects.length > 0) {
    docChildren.push(sectionHeading("Projects", accentHex));
    projects.forEach((proj) => {
      const children = [
        new TextRun({ text: proj.title || "Project", bold: true, size: 21, color: "111827", font: "Calibri" })
      ];
      if (proj.technologies) {
        children.push(
          new TextRun({ text: ` (${proj.technologies})`, italics: true, size: 19, color: "4B5563", font: "Calibri" })
        );
      }
      const link = normalizeUrl(proj.link);
      if (link) {
        children.push(new TextRun({ text: "  ", size: 19, font: "Calibri" }));
        children.push(
          new ExternalHyperlink({
            link,
            children: [
              new TextRun({
                text: "Link ↗",
                style: "Hyperlink",
                size: 18,
                color: "2563EB",
                underline: {},
                font: "Calibri"
              })
            ]
          })
        );
      }
      docChildren.push(new Paragraph({ spacing: { before: 90, after: 30 }, children }));
      if (proj.description) docChildren.push(...splitLinesToParagraphs(proj.description));
    });
  }

  if (education.length > 0) {
    docChildren.push(sectionHeading("Education", accentHex));
    education.forEach((edu) => {
      const dates = [edu.startDate, edu.endDate].filter(Boolean).join(" – ");
      docChildren.push(buildHeaderRow(edu.degree || "Degree", edu.school || "School", dates, ""));
      if (edu.description) docChildren.push(...splitLinesToParagraphs(edu.description));
    });
  }

  if (skills.length > 0) {
    docChildren.push(sectionHeading("Skills", accentHex));
    docChildren.push(
      new Paragraph({
        spacing: { before: 40, after: 80 },
        children: [
          new TextRun({
            text: skills.join("  •  "),
            size: 20,
            color: "1F2937",
            font: "Calibri"
          })
        ]
      })
    );
  }

  return docChildren;
};

const buildCoverLetterChildren = (resumeData, accentHex) => {
  const { personalInfo = {}, coverLetter = {} } = resumeData;
  const children = [];

  children.push(
    new Paragraph({
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: personalInfo.fullName || "Your Name",
          bold: true,
          size: 32,
          color: "111827",
          font: "Calibri"
        })
      ]
    })
  );

  const contact = [personalInfo.email, personalInfo.phone, personalInfo.address].filter(Boolean).join("  •  ");
  if (contact) {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 180 },
        border: { bottom: { color: accentHex, space: 6, style: BorderStyle.SINGLE, size: 10 } },
        children: [new TextRun({ text: contact, size: 19, color: "4B5563", font: "Calibri" })]
      })
    );
  }

  if (coverLetter.letterDate) {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: coverLetter.letterDate, size: 21, color: "374151", font: "Calibri" })]
      })
    );
  }

  const recipientLines = [coverLetter.recipientName, coverLetter.recipientTitle, coverLetter.companyName].filter(Boolean);
  recipientLines.forEach((line) => {
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 30 },
        children: [new TextRun({ text: line, size: 21, color: "1F2937", font: "Calibri" })]
      })
    );
  });

  if (coverLetter.salutation) {
    children.push(
      new Paragraph({
        spacing: { before: 160, after: 120 },
        children: [new TextRun({ text: coverLetter.salutation, bold: true, size: 21, color: "111827", font: "Calibri" })]
      })
    );
  }

  if (coverLetter.body) {
    children.push(...splitLinesToParagraphs(coverLetter.body));
  }

  children.push(
    new Paragraph({
      spacing: { before: 180, after: 40 },
      children: [new TextRun({ text: coverLetter.closing || "Sincerely,", size: 21, color: "1F2937", font: "Calibri" })]
    }),
    new Paragraph({
      spacing: { before: 20, after: 0 },
      children: [new TextRun({ text: personalInfo.fullName || "", bold: true, size: 21, color: "111827", font: "Calibri" })]
    })
  );

  return children;
};

/**
 * Generates and downloads a genuine Microsoft Word (.docx) OpenXML file.
 */
export const downloadAsWord = async (resumeDataOrElement, filename = "document.docx", mode = "resume", fallbackElement = null) => {
  const isStructured = resumeDataOrElement && typeof resumeDataOrElement === "object" && !resumeDataOrElement.nodeType;
  const accentHex = isStructured && resumeDataOrElement.colorTheme
    ? resumeDataOrElement.colorTheme.replace("#", "").toUpperCase()
    : "1E3A8A";

  let docChildren;
  if (isStructured) {
    docChildren = mode === "coverLetter"
      ? buildCoverLetterChildren(resumeDataOrElement, accentHex)
      : buildResumeChildren(resumeDataOrElement, accentHex);
  } else {
    const el = resumeDataOrElement || fallbackElement;
    if (!el) return;
    docChildren = splitLinesToParagraphs(el.innerText || "");
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 860, bottom: 720, left: 860 }
          }
        },
        children: docChildren
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = filename.endsWith(".docx") ? filename : `${filename}.docx`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(url);
};
