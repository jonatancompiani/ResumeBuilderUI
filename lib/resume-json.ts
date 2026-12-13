// Helpers to export/import the resume builder data as a portable JSON file.

export const RESUME_JSON_VERSION = 1

export interface ResumeFormData {
  personalInfo: {
    fullName: string
    email: string
    phone: string
    location: string
    linkedin?: string
    github?: string
    summary?: string
  }
  workExperiences: {
    company: string
    position: string
    startDate: string
    endDate: string
    description?: string
  }[]
  education: {
    institution: string
    degree: string
    fieldOfStudy?: string
    startDate: string
    endDate: string
  }[]
  skills: string[]
  languages: {
    language: string
    proficiency: string
  }[]
}

export interface ResumeJsonFile {
  version: number
  exportedAt: string
  themeColor?: string
  /** Profile picture as a data URL (data:image/...;base64,...) */
  avatar?: string
  data: ResumeFormData
}

export interface ImportedResume {
  data: ResumeFormData
  themeColor?: string
  avatar?: string
}

const str = (value: unknown): string => (typeof value === "string" ? value : value == null ? "" : String(value))

const arr = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

const obj = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {}

export function buildResumeJson(data: ResumeFormData, themeColor?: string, avatar?: string): ResumeJsonFile {
  return {
    version: RESUME_JSON_VERSION,
    exportedAt: new Date().toISOString(),
    themeColor: themeColor || undefined,
    avatar: avatar || undefined,
    data,
  }
}

/**
 * Parses and normalizes a resume JSON file. Accepts both the full export format
 * ({ version, data, ... }) and a bare form-data object. Missing fields become empty
 * values so the form can still be loaded and completed by the user.
 */
export function parseResumeJson(text: string): ImportedResume {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error("The file is not valid JSON.")
  }

  const root = obj(raw)
  const source = obj(root.data ?? raw)

  if (!("personalInfo" in source) && !("workExperiences" in source) && !("education" in source)) {
    throw new Error("The file does not look like a resume export.")
  }

  const personal = obj(source.personalInfo)

  const data: ResumeFormData = {
    personalInfo: {
      fullName: str(personal.fullName),
      email: str(personal.email),
      phone: str(personal.phone),
      location: str(personal.location),
      linkedin: str(personal.linkedin),
      github: str(personal.github),
      summary: str(personal.summary),
    },
    workExperiences: arr(source.workExperiences).map((item) => {
      const e = obj(item)
      return {
        company: str(e.company),
        position: str(e.position),
        startDate: str(e.startDate),
        endDate: str(e.endDate),
        description: str(e.description),
      }
    }),
    education: arr(source.education).map((item) => {
      const e = obj(item)
      return {
        institution: str(e.institution),
        degree: str(e.degree),
        fieldOfStudy: str(e.fieldOfStudy),
        startDate: str(e.startDate),
        endDate: str(e.endDate),
      }
    }),
    skills: arr(source.skills)
      .map(str)
      .map((s) => s.trim())
      .filter(Boolean),
    languages: arr(source.languages).map((item) => {
      const l = obj(item)
      return {
        language: str(l.language),
        proficiency: str(l.proficiency),
      }
    }),
  }

  const themeColor = typeof root.themeColor === "string" ? root.themeColor : undefined
  const avatar =
    typeof root.avatar === "string" && /^data:image\/[a-z0-9.+-]+;base64,/i.test(root.avatar) ? root.avatar : undefined

  return { data, themeColor, avatar }
}

export function downloadJson(content: unknown, fileName: string) {
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
