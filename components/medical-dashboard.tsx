"use client"

import type React from "react"
import { useState, useEffect } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Home,
  UserPlus,
  Users,
  Building2,
  FileText,
  FlaskConical,
  FolderOpen,
  Activity,
  Stethoscope,
  TrendingUp,
  Pill,
  Info,
  FileSpreadsheet,
  ShieldCheck,
  Lock,
  Printer,
  ChevronLeft,
  Edit,
  ChevronRight,
  Plus,
} from "lucide-react"

const mockPatients = [
  {
    id: "P001",
    rn: "RN2024001",
    name: "Patient A",
    age: 45,
    gender: "Male",
    queueNumber: "Q001",
    status: "Waiting",
    arrivalTime: "09:15 AM",
  },
  {
    id: "P002",
    rn: "RN2024002",
    name: "Patient B",
    age: 32,
    gender: "Female",
    queueNumber: "Q002",
    status: "In Progress",
    arrivalTime: "09:30 AM",
  },
  {
    id: "P003",
    rn: "RN2024003",
    name: "Patient C",
    age: 58,
    gender: "Male",
    queueNumber: "Q003",
    status: "Waiting",
    arrivalTime: "10:00 AM",
  },
  {
    id: "P004",
    rn: "RN2024004",
    name: "Patient D",
    age: 28,
    gender: "Female",
    queueNumber: "Q004",
    status: "Waiting",
    arrivalTime: "10:15 AM",
  },
  {
    id: "P005",
    rn: "RN2024005",
    name: "Patient E",
    age: 67,
    gender: "Male",
    queueNumber: "Q005",
    status: "Completed",
    arrivalTime: "08:45 AM",
  },
]

const mockTriagePatients = {
  red: [
    {
      id: "T001",
      rn: "RN2024101",
      name: "Emergency Patient A",
      age: 65,
      gender: "Male",
      queueNumber: "R001",
      chiefComplaint: "Chest pain, difficulty breathing",
      arrivalTime: "10:30 AM",
      triageLevel: 1,
    },
    {
      id: "T002",
      rn: "RN2024102",
      name: "Emergency Patient B",
      age: 42,
      gender: "Female",
      queueNumber: "R002",
      chiefComplaint: "Severe head trauma from accident",
      arrivalTime: "11:00 AM",
      triageLevel: 1,
    },
  ],
  yellow: [
    {
      id: "T003",
      rn: "RN2024103",
      name: "Urgent Patient A",
      age: 38,
      gender: "Male",
      queueNumber: "Y001",
      chiefComplaint: "High fever, persistent vomiting",
      arrivalTime: "09:45 AM",
      triageLevel: 2,
    },
    {
      id: "T004",
      rn: "RN2024104",
      name: "Urgent Patient B",
      age: 55,
      gender: "Female",
      queueNumber: "Y002",
      chiefComplaint: "Severe abdominal pain",
      arrivalTime: "10:15 AM",
      triageLevel: 2,
    },
    {
      id: "T005",
      rn: "RN2024105",
      name: "Urgent Patient C",
      age: 29,
      gender: "Male",
      queueNumber: "Y003",
      chiefComplaint: "Deep laceration requiring sutures",
      arrivalTime: "11:30 AM",
      triageLevel: 2,
    },
  ],
  green: [
    {
      id: "T006",
      rn: "RN2024106",
      name: "Non-Urgent Patient A",
      age: 24,
      gender: "Female",
      queueNumber: "G001",
      chiefComplaint: "Minor sprain, ankle pain",
      arrivalTime: "09:00 AM",
      triageLevel: 3,
    },
    {
      id: "T007",
      rn: "RN2024107",
      name: "Non-Urgent Patient B",
      age: 48,
      gender: "Male",
      queueNumber: "G002",
      chiefComplaint: "Common cold symptoms",
      arrivalTime: "09:30 AM",
      triageLevel: 3,
    },
  ],
}

export function MedicalDashboard() {
  const [activeSection, setActiveSection] = useState<"triage" | "records" | "emr">("triage")
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null)
  const [showPrimaryTriageForm, setShowPrimaryTriageForm] = useState(true)
  const [showSecondaryTriageForm, setShowSecondaryTriageForm] = useState(false)
  
  // EMR states
  const [submissions, setSubmissions] = useState<any[]>([])
  const [selectedSubmission, setSelectedSubmission] = useState<any | null>(null)
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false)

  const [triageStep, setTriageStep] = useState<"zone-select" | "queue" | "patient-form">("zone-select")
  const [selectedZone, setSelectedZone] = useState<"red" | "yellow" | "green" | null>(null)
  const [selectedTriagePatient, setSelectedTriagePatient] = useState<string | null>(null)

  const [patientsData, setPatientsData] = useState<Record<string, any>>({})

  const [patientForm, setPatientForm] = useState({
    rn: "",
    dateTime: "",
    location: "",
    patientName: "",
    queueNumber: "",
    gender: "",
  })

  const [primaryTriageForm, setPrimaryTriageForm] = useState({
    triage: "",
    chiefComplaint: "",
    comment: "",
    preparedBy: "",
  })

  // Fetch EMR submissions
  const fetchSubmissions = async () => {
    setIsLoadingSubmissions(true)
    try {
      const response = await fetch('https://veristic-nonsoberly-lakisha.ngrok-free.dev/api/view', {
        headers: {
          'ngrok-skip-browser-warning': 'true',
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        const data = await response.json()
        setSubmissions(data)
      } else {
        console.error('Failed to fetch submissions:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Error fetching submissions:', error)
    } finally {
      setIsLoadingSubmissions(false)
    }
  }

  // Auto-refresh EMR data every 30 seconds when on EMR section
  useEffect(() => {
    if (activeSection === 'emr') {
      fetchSubmissions()
      const interval = setInterval(fetchSubmissions, 30000)
      return () => clearInterval(interval)
    }
  }, [activeSection])

  const [secondaryTriageForm, setSecondaryTriageForm] = useState({
    triage: "",
    bpSystolic: "",
    bpDiastolic: "",
    heartRate: "",
    respiratoryRate: "",
    spo2: "",
    painScale: "",
    preparedBy: "",
  })

  const patient = mockPatients.find((p) => p.id === selectedPatient)

  const handleSubmitTriage = () => {
    if (!selectedZone || !patientForm.patientName || !primaryTriageForm.triage) {
      alert("Please fill in all required fields")
      return
    }

    // Create new patient object
    const newPatient = {
      id: `T${Date.now()}`,
      rn: patientForm.rn,
      name: patientForm.patientName,
      age: 0, // Would be calculated from date of birth in real app
      gender: patientForm.gender,
      queueNumber: patientForm.queueNumber,
      chiefComplaint: primaryTriageForm.chiefComplaint,
      arrivalTime: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      triageLevel: Number.parseInt(primaryTriageForm.triage),
    }

    setPatientsData({
      ...patientsData,
      [newPatient.id]: {
        ...newPatient,
        location: patientForm.location,
        dateTime: patientForm.dateTime,
        primaryTriage: { ...primaryTriageForm },
        secondaryTriage: showSecondaryTriageForm ? { ...secondaryTriageForm } : null,
      },
    })

    // Add to the appropriate zone queue
    mockTriagePatients[selectedZone].push(newPatient)

    // Reset forms and navigate back to queue
    setPatientForm({
      rn: "",
      dateTime: "",
      location: "",
      patientName: "",
      queueNumber: "",
      gender: "",
    })
    setPrimaryTriageForm({
      triage: "",
      chiefComplaint: "",
      comment: "",
      preparedBy: "",
    })
    setSecondaryTriageForm({
      triage: "",
      bpSystolic: "",
      bpDiastolic: "",
      heartRate: "",
      respiratoryRate: "",
      spo2: "",
      painScale: "",
      preparedBy: "",
    })
    setShowPrimaryTriageForm(true)
    setShowSecondaryTriageForm(false)
    setTriageStep("queue")

    alert("Patient added to queue successfully!")
  }

  const getZoneColor = (zone: "red" | "yellow" | "green") => {
    switch (zone) {
      case "red":
        return {
          bg: "bg-red-500 hover:bg-red-600",
          border: "border-red-300",
          text: "text-red-700",
          lightBg: "bg-red-50",
        }
      case "yellow":
        return {
          bg: "bg-yellow-500 hover:bg-yellow-600",
          border: "border-yellow-300",
          text: "text-yellow-700",
          lightBg: "bg-yellow-50",
        }
      case "green":
        return {
          bg: "bg-green-500 hover:bg-green-600",
          border: "border-green-300",
          text: "text-green-700",
          lightBg: "bg-green-50",
        }
    }
  }

  const handleViewPatientDetails = (patientId: string) => {
    setSelectedTriagePatient(patientId)
    setTriageStep("patient-form")

    // Find patient in mockTriagePatients
    let foundPatient = null
    for (const zone of ["red", "yellow", "green"] as const) {
      const patient = mockTriagePatients[zone].find((p) => p.id === patientId)
      if (patient) {
        foundPatient = patient
        break
      }
    }

    // Load saved patient data if it exists, otherwise use mock data
    const savedData = patientsData[patientId]
    if (savedData) {
      setPatientForm({
        rn: savedData.rn || "",
        dateTime: savedData.dateTime || "",
        location: savedData.location || "",
        patientName: savedData.name || "",
        queueNumber: savedData.queueNumber || "",
        gender: savedData.gender || "",
      })

      if (savedData.primaryTriage) {
        setPrimaryTriageForm({ ...savedData.primaryTriage })
        setShowPrimaryTriageForm(true)
      }

      if (savedData.secondaryTriage) {
        setSecondaryTriageForm({ ...savedData.secondaryTriage })
        setShowSecondaryTriageForm(true)
      }
    } else if (foundPatient) {
      // Load from mock data if no saved data exists
      setPatientForm({
        rn: foundPatient.rn || "",
        dateTime: new Date().toISOString().slice(0, 16),
        location: "Emergency Department",
        patientName: foundPatient.name || "",
        queueNumber: foundPatient.queueNumber || "",
        gender: foundPatient.gender || "",
      })

      setPrimaryTriageForm({
        triage: `Level ${foundPatient.triageLevel || ""}`,
        chiefComplaint: foundPatient.chiefComplaint || "",
        comment: "",
        preparedBy: "",
      })

      setShowPrimaryTriageForm(true)
      setShowSecondaryTriageForm(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-purple-100 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-yellow-600 rounded-sm flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-600">iPesakit</h1>
              <p className="text-xs text-muted-foreground">Patient Portal System</p>
            </div>
          </div>
          <div className="bg-red-600 text-white px-3 py-1 rounded text-sm font-medium">SID: IPAP01</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-semibold text-sm">Staff Member</p>
            <p className="text-xs text-muted-foreground">Portal Staff</p>
          </div>
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            S
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-70px)]">
        {/* Sidebar */}
        <aside className="w-64 bg-gradient-to-b from-purple-100 to-purple-200 border-r border-purple-300 overflow-y-auto">
          <nav className="p-4 space-y-1">
            <SidebarItem icon={Home} label="Home" />
            <SidebarItem icon={UserPlus} label="Registration" />
            <SidebarItem icon={Users} label="Outpatient" />
            <SidebarItem icon={Building2} label="Inpatient" />
            <SidebarItem icon={FileText} label="e-Document" />
            <SidebarItem icon={FlaskConical} label="Lab Result" />
            <SidebarItem
              icon={FolderOpen}
              label="Record Management"
              active={activeSection === "records"}
              onClick={() => {
                setActiveSection("records")
                setSelectedPatient(null)
              }}
            />
            <SidebarItem
              icon={Activity}
              label="T & E"
              active={activeSection === "triage"}
              onClick={() => {
                setActiveSection("triage")
                setTriageStep("zone-select")
                setSelectedZone(null)
                setSelectedTriagePatient(null)
              }}
            />
            <SidebarItem 
              icon={Stethoscope} 
              label="EMR" 
              active={activeSection === "emr"}
              onClick={() => {
                setActiveSection("emr")
                setSelectedSubmission(null)
              }}
            />
            <SidebarItem icon={TrendingUp} label="LAB Order Management Registry" />
            <SidebarItem icon={FileSpreadsheet} label="BC Report" />
            <SidebarItem icon={Pill} label="Pharmacy" />
            <SidebarItem icon={Info} label="Mortuary Information" />
            <SidebarItem icon={FileText} label="Medical Report System" />
            <SidebarItem icon={ShieldCheck} label="UM Staff Verification" />

            <div className="pt-4 border-t border-purple-300 mt-4">
              <p className="text-xs font-semibold text-purple-900 px-3 pb-2">UMCCED</p>
              <SidebarItem icon={Lock} label="Change Password" />
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            {activeSection === "records" && !selectedPatient && (
              <div>
                <h2 className="text-2xl font-bold text-purple-900 mb-6">Currently Queuing Patients</h2>

                <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-purple-100 border-b border-purple-200">
                          <tr>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Queue #</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">RN</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Patient Name</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Age</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Gender</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Arrival Time</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Status</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-100">
                          {mockPatients.map((patient) => (
                            <tr key={patient.id} className="hover:bg-purple-50 transition-colors">
                              <td className="px-6 py-4 text-sm font-medium text-purple-900">{patient.queueNumber}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.rn}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.name}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.age}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.gender}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.arrivalTime}</td>
                              <td className="px-6 py-4 text-sm">
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    patient.status === "Waiting"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : patient.status === "In Progress"
                                        ? "bg-blue-100 text-blue-800"
                                        : "bg-green-100 text-green-800"
                                  }`}
                                >
                                  {patient.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm">
                                <Button
                                  size="sm"
                                  className="bg-purple-600 hover:bg-purple-700 gap-1"
                                  onClick={() => setSelectedPatient(patient.id)}
                                >
                                  View Details
                                  <ChevronRight className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeSection === "records" && selectedPatient && patient && (
              <div>
                <Button
                  variant="outline"
                  className="mb-6 gap-2 bg-transparent"
                  onClick={() => setSelectedPatient(null)}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to Patient List
                </Button>

                <h2 className="text-2xl font-bold text-red-700 text-center mb-6">Confidential</h2>

                {/* Patient Information */}
                <Card className="mb-6 bg-white/80 backdrop-blur-sm border-purple-200">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b border-purple-200">Patient Information</h3>
                    <div className="grid grid-cols-3 gap-6">
                      <div>
                        <Label className="text-sm text-muted-foreground">Registration Number</Label>
                        <p className="text-base font-medium mt-1">{patient.rn}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Queue Number</Label>
                        <p className="text-base font-medium mt-1">{patient.queueNumber}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Status</Label>
                        <p className="text-base font-medium mt-1">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              patient.status === "Waiting"
                                ? "bg-yellow-100 text-yellow-800"
                                : patient.status === "In Progress"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-green-100 text-green-800"
                            }`}
                          >
                            {patient.status}
                          </span>
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Patient Name</Label>
                        <p className="text-base font-medium mt-1">{patient.name}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Age</Label>
                        <p className="text-base font-medium mt-1">{patient.age} years</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Gender</Label>
                        <p className="text-base font-medium mt-1">{patient.gender}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Arrival Time</Label>
                        <p className="text-base font-medium mt-1">{patient.arrivalTime}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Past History */}
                <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4 pb-2 border-b border-purple-200">Past Medical History</h3>

                    <div className="space-y-6">
                      {/* Previous Visits */}
                      <div>
                        <h4 className="font-semibold text-base mb-3">Previous Visits</h4>
                        <div className="space-y-3">
                          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                            <div className="flex justify-between items-start mb-2">
                              <p className="font-medium">Visit Date: 15 Dec 2024</p>
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">
                              <span className="font-medium">Diagnosis:</span> Upper Respiratory Tract Infection
                            </p>
                            <p className="text-sm text-muted-foreground">
                              <span className="font-medium">Treatment:</span> Prescribed antibiotics, rest advised
                            </p>
                          </div>

                          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                            <div className="flex justify-between items-start mb-2">
                              <p className="font-medium">Visit Date: 28 Nov 2024</p>
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">
                              <span className="font-medium">Diagnosis:</span> Routine Check-up
                            </p>
                            <p className="text-sm text-muted-foreground">
                              <span className="font-medium">Treatment:</span> Blood pressure monitoring, dietary advice
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Chronic Conditions */}
                      <div>
                        <h4 className="font-semibold text-base mb-3">Chronic Conditions</h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                            <p className="font-medium text-sm">Hypertension</p>
                            <p className="text-xs text-muted-foreground mt-1">Since 2020</p>
                          </div>
                          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                            <p className="font-medium text-sm">Type 2 Diabetes</p>
                            <p className="text-xs text-muted-foreground mt-1">Since 2018</p>
                          </div>
                        </div>
                      </div>

                      {/* Allergies */}
                      <div>
                        <h4 className="font-semibold text-base mb-3">Known Allergies</h4>
                        <div className="flex gap-2 flex-wrap">
                          <span className="px-3 py-1 bg-red-50 text-red-800 rounded-full text-sm border border-red-200">
                            Penicillin
                          </span>
                          <span className="px-3 py-1 bg-red-50 text-red-800 rounded-full text-sm border border-red-200">
                            Peanuts
                          </span>
                        </div>
                      </div>

                      {/* Current Medications */}
                      <div>
                        <h4 className="font-semibold text-base mb-3">Current Medications</h4>
                        <div className="space-y-2">
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="font-medium text-sm">Metformin 500mg</p>
                            <p className="text-xs text-muted-foreground">Twice daily with meals</p>
                          </div>
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="font-medium text-sm">Amlodipine 5mg</p>
                            <p className="text-xs text-muted-foreground">Once daily in the morning</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeSection === "triage" && triageStep === "zone-select" && (
              <div>
                <h2 className="text-3xl font-bold text-purple-900 mb-8 text-center">Select Triage Zone</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                  {/* Red Zone */}
                  <Card
                    className="border-4 border-red-300 hover:border-red-400 transition-all cursor-pointer hover:shadow-xl"
                    onClick={() => {
                      setSelectedZone("red")
                      setTriageStep("queue")
                    }}
                  >
                    <CardContent className="p-8 text-center">
                      <div className="w-24 h-24 bg-red-500 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                        <Activity className="w-12 h-12 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-red-700 mb-2">Red Zone</h3>
                      <p className="text-red-600 font-medium mb-4">Emergency / Critical</p>
                      <p className="text-sm text-muted-foreground">
                        Life-threatening conditions requiring immediate attention
                      </p>
                      <div className="mt-4 pt-4 border-t border-red-200">
                        <p className="text-3xl font-bold text-red-700">{mockTriagePatients.red.length}</p>
                        <p className="text-xs text-muted-foreground">Patients in queue</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Yellow Zone */}
                  <Card
                    className="border-4 border-yellow-300 hover:border-yellow-400 transition-all cursor-pointer hover:shadow-xl"
                    onClick={() => {
                      setSelectedZone("yellow")
                      setTriageStep("queue")
                    }}
                  >
                    <CardContent className="p-8 text-center">
                      <div className="w-24 h-24 bg-yellow-500 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                        <Activity className="w-12 h-12 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-yellow-700 mb-2">Yellow Zone</h3>
                      <p className="text-yellow-600 font-medium mb-4">Urgent</p>
                      <p className="text-sm text-muted-foreground">
                        Serious conditions requiring prompt medical attention
                      </p>
                      <div className="mt-4 pt-4 border-t border-yellow-200">
                        <p className="text-3xl font-bold text-yellow-700">{mockTriagePatients.yellow.length}</p>
                        <p className="text-xs text-muted-foreground">Patients in queue</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Green Zone */}
                  <Card
                    className="border-4 border-green-300 hover:border-green-400 transition-all cursor-pointer hover:shadow-xl"
                    onClick={() => {
                      setSelectedZone("green")
                      setTriageStep("queue")
                    }}
                  >
                    <CardContent className="p-8 text-center">
                      <div className="w-24 h-24 bg-green-500 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                        <Activity className="w-12 h-12 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-green-700 mb-2">Green Zone</h3>
                      <p className="text-green-600 font-medium mb-4">Non-Urgent</p>
                      <p className="text-sm text-muted-foreground">Minor conditions that can wait for treatment</p>
                      <div className="mt-4 pt-4 border-t border-green-200">
                        <p className="text-3xl font-bold text-green-700">{mockTriagePatients.green.length}</p>
                        <p className="text-xs text-muted-foreground">Patients in queue</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {activeSection === "triage" && triageStep === "queue" && selectedZone && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <Button
                    variant="outline"
                    className="gap-2 bg-transparent"
                    onClick={() => {
                      setTriageStep("zone-select")
                      setSelectedZone(null)
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to Zone Selection
                  </Button>

                  <Button
                    className={`gap-2 ${getZoneColor(selectedZone).bg} text-white`}
                    onClick={() => {
                      setTriageStep("patient-form")
                      setSelectedTriagePatient(null)
                      setPatientForm({
                        rn: "",
                        dateTime: "",
                        location: "",
                        patientName: "",
                        queueNumber: "",
                        gender: "",
                      })
                      setPrimaryTriageForm({
                        triage: "",
                        chiefComplaint: "",
                        comment: "",
                        preparedBy: "",
                      })
                      setSecondaryTriageForm({
                        triage: "",
                        bpSystolic: "",
                        bpDiastolic: "",
                        heartRate: "",
                        respiratoryRate: "",
                        spo2: "",
                        painScale: "",
                        preparedBy: "",
                      })
                      setShowPrimaryTriageForm(true)
                      setShowSecondaryTriageForm(false)
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Add Triage
                  </Button>
                </div>

                <h2 className="text-2xl font-bold text-purple-900 mb-2">
                  {selectedZone.charAt(0).toUpperCase() + selectedZone.slice(1)} Zone Queue
                </h2>
                <p className="text-muted-foreground mb-6">
                  {selectedZone === "red" && "Emergency / Critical patients requiring immediate attention"}
                  {selectedZone === "yellow" && "Urgent patients requiring prompt medical attention"}
                  {selectedZone === "green" && "Non-urgent patients with minor conditions"}
                </p>

                <Card className={`bg-white/80 backdrop-blur-sm border-2 ${getZoneColor(selectedZone).border}`}>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead
                          className={`${getZoneColor(selectedZone).lightBg} border-b-2 ${getZoneColor(selectedZone).border}`}
                        >
                          <tr>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Queue #</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">RN</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Patient Name</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Age</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Gender</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">
                              Chief Complaint
                            </th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Arrival Time</th>
                            <th className="px-6 py-3 text-left text-sm font-semibold text-purple-900">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-100">
                          {mockTriagePatients[selectedZone].map((patient) => (
                            <tr key={patient.id} className="hover:bg-purple-50 transition-colors">
                              <td className={`px-6 py-4 text-sm font-bold ${getZoneColor(selectedZone).text}`}>
                                {patient.queueNumber}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.rn}</td>
                              <td className="px-6 py-4 text-sm font-medium text-gray-700">{patient.name}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.age}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.gender}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.chiefComplaint}</td>
                              <td className="px-6 py-4 text-sm text-gray-700">{patient.arrivalTime}</td>
                              <td className="px-6 py-4 text-sm">
                                <Button
                                  size="sm"
                                  className="bg-purple-600 hover:bg-purple-700 gap-1"
                                  onClick={() => handleViewPatientDetails(patient.id)}
                                >
                                  View Details
                                  <ChevronRight className="w-4 h-4" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeSection === "triage" && triageStep === "patient-form" && (
              <>
                {/* Confidential Banner */}
                <div className="text-center mb-4">
                  <h2 className="text-2xl font-bold text-red-700">Confidential</h2>
                </div>

                {/* Patient Information Card */}
                <Card className="mb-6 bg-white/80 backdrop-blur-sm border-purple-200">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-3 gap-6 mb-6">
                      <div>
                        <Label className="text-sm text-muted-foreground">RN</Label>
                        <Input
                          className="mt-1 bg-white"
                          placeholder="Registration Number"
                          value={patientForm.rn}
                          onChange={(e) => setPatientForm({ ...patientForm, rn: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Date / Time</Label>
                        <Input
                          className="mt-1 bg-white"
                          type="datetime-local"
                          value={patientForm.dateTime}
                          onChange={(e) => setPatientForm({ ...patientForm, dateTime: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Location</Label>
                        <Input
                          className="mt-1 bg-white"
                          placeholder="Location"
                          value={patientForm.location}
                          onChange={(e) => setPatientForm({ ...patientForm, location: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Patient Name</Label>
                        <Input
                          className="mt-1 bg-white"
                          placeholder="Patient name"
                          value={patientForm.patientName}
                          onChange={(e) => setPatientForm({ ...patientForm, patientName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Queue Number</Label>
                        <Input
                          className="mt-1 bg-white"
                          placeholder="Queue number"
                          value={patientForm.queueNumber}
                          onChange={(e) => setPatientForm({ ...patientForm, queueNumber: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Gender</Label>
                        <Input
                          className="mt-1 bg-white"
                          placeholder="Gender"
                          value={patientForm.gender}
                          onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="gap-2 bg-transparent"
                        onClick={() => {
                          setTriageStep("queue")
                          setSelectedTriagePatient(null)
                        }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </Button>
                      <Button variant="outline" className="gap-2 bg-transparent">
                        <Printer className="w-4 h-4" />
                        Print Queue Number
                      </Button>
                      <Button variant="outline" className="gap-2 bg-transparent">
                        <Printer className="w-4 h-4" />
                        Print
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Summary of Triage */}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-purple-900 mb-4 underline">Summary of Triage</h3>

                  {/* Primary Triage */}
                  <Card className="mb-4 border-2 border-dashed border-purple-300 bg-white/80 backdrop-blur-sm">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <h4 className="text-lg font-semibold text-purple-900">PRIMARY TRIAGE</h4>
                        </div>
                        {!showPrimaryTriageForm && (
                          <Button
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 gap-1"
                            onClick={() => setShowPrimaryTriageForm(true)}
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </Button>
                        )}
                      </div>

                      {showPrimaryTriageForm ? (
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium text-purple-900">Triage Level (1-3)</Label>
                            <Input
                              className="mt-1 bg-purple-50"
                              placeholder="Enter triage level (1-3)"
                              value={primaryTriageForm.triage}
                              onChange={(e) => setPrimaryTriageForm({ ...primaryTriageForm, triage: e.target.value })}
                            />
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Chief Complaint</Label>
                            <Input
                              className="mt-1 bg-purple-50"
                              placeholder="Enter chief complaint"
                              value={primaryTriageForm.chiefComplaint}
                              onChange={(e) =>
                                setPrimaryTriageForm({ ...primaryTriageForm, chiefComplaint: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Comment</Label>
                            <Input
                              className="mt-1 bg-purple-50"
                              placeholder="Additional comments"
                              value={primaryTriageForm.comment}
                              onChange={(e) => setPrimaryTriageForm({ ...primaryTriageForm, comment: e.target.value })}
                            />
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Prepared by</Label>
                            <Input
                              className="mt-1 bg-purple-50"
                              placeholder="Staff name"
                              value={primaryTriageForm.preparedBy}
                              onChange={(e) =>
                                setPrimaryTriageForm({ ...primaryTriageForm, preparedBy: e.target.value })
                              }
                            />
                          </div>

                          <Button
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={() => setShowPrimaryTriageForm(false)}
                          >
                            Save Primary Triage
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium text-purple-900">
                              Final Triage : {primaryTriageForm.triage || "-"}
                            </Label>
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Triage</Label>
                            <p className="text-sm text-gray-700 mt-1 p-3 bg-purple-50 rounded">
                              {primaryTriageForm.triage || "-"}
                            </p>
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Chief Complaint</Label>
                            <p className="text-sm text-gray-700 mt-1 p-3 bg-purple-50 rounded">
                              {primaryTriageForm.chiefComplaint || "-"}
                            </p>
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Comment</Label>
                            <p className="text-sm text-gray-700 mt-1 p-3 bg-purple-50 rounded">
                              {primaryTriageForm.comment || "-"}
                            </p>
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Prepared by:</Label>
                            <p className="text-sm text-gray-700 mt-1">
                              {primaryTriageForm.preparedBy || "Staff Member"}
                            </p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {!showPrimaryTriageForm && !showSecondaryTriageForm && (
                    <Button
                      className="gap-2 bg-purple-600 hover:bg-purple-700 mb-4"
                      onClick={() => setShowSecondaryTriageForm(true)}
                    >
                      <Plus className="w-4 h-4" />
                      Add Secondary Triage
                    </Button>
                  )}

                  {/* Secondary Triage Form */}
                  {showSecondaryTriageForm && (
                    <Card className="border-2 border-dashed border-purple-300 bg-white/80 backdrop-blur-sm">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <h4 className="text-lg font-semibold text-purple-900">SECONDARY TRIAGE</h4>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <Label className="text-sm font-medium text-purple-900">Triage Level</Label>
                            <Input
                              className="mt-1 bg-purple-50"
                              placeholder="Enter triage level (1-3)"
                              value={secondaryTriageForm.triage}
                              onChange={(e) =>
                                setSecondaryTriageForm({ ...secondaryTriageForm, triage: e.target.value })
                              }
                            />
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900 mb-2 block">Vital Signs</Label>
                            <div className="grid grid-cols-2 gap-4 p-4 bg-purple-50 rounded-lg">
                              <div>
                                <Label className="text-xs text-muted-foreground">
                                  Blood Pressure - Systolic (mmHg)
                                </Label>
                                <Input
                                  className="mt-1 bg-white"
                                  placeholder="e.g., 120"
                                  value={secondaryTriageForm.bpSystolic}
                                  onChange={(e) =>
                                    setSecondaryTriageForm({ ...secondaryTriageForm, bpSystolic: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">
                                  Blood Pressure - Diastolic (mmHg)
                                </Label>
                                <Input
                                  className="mt-1 bg-white"
                                  placeholder="e.g., 80"
                                  value={secondaryTriageForm.bpDiastolic}
                                  onChange={(e) =>
                                    setSecondaryTriageForm({ ...secondaryTriageForm, bpDiastolic: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Heart Rate (bpm)</Label>
                                <Input
                                  className="mt-1 bg-white"
                                  placeholder="e.g., 75"
                                  value={secondaryTriageForm.heartRate}
                                  onChange={(e) =>
                                    setSecondaryTriageForm({ ...secondaryTriageForm, heartRate: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Respiratory Rate (rpm)</Label>
                                <Input
                                  className="mt-1 bg-white"
                                  placeholder="e.g., 16"
                                  value={secondaryTriageForm.respiratoryRate}
                                  onChange={(e) =>
                                    setSecondaryTriageForm({ ...secondaryTriageForm, respiratoryRate: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">SpO2 (%)</Label>
                                <Input
                                  className="mt-1 bg-white"
                                  placeholder="e.g., 98"
                                  value={secondaryTriageForm.spo2}
                                  onChange={(e) =>
                                    setSecondaryTriageForm({ ...secondaryTriageForm, spo2: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">
                                  Pain Scale (Numeric Rating Scale 0-10)
                                </Label>
                                <Input
                                  className="mt-1 bg-white"
                                  placeholder="0-10"
                                  value={secondaryTriageForm.painScale}
                                  onChange={(e) =>
                                    setSecondaryTriageForm({ ...secondaryTriageForm, painScale: e.target.value })
                                  }
                                />
                              </div>
                            </div>
                          </div>

                          <div>
                            <Label className="text-sm font-medium text-purple-900">Prepared by</Label>
                            <Input
                              className="mt-1 bg-purple-50"
                              placeholder="Staff name"
                              value={secondaryTriageForm.preparedBy}
                              onChange={(e) =>
                                setSecondaryTriageForm({ ...secondaryTriageForm, preparedBy: e.target.value })
                              }
                            />
                          </div>

                          <div className="flex gap-3 pt-4">
                            <Button
                              className="bg-blue-600 hover:bg-blue-700"
                              onClick={() => setShowSecondaryTriageForm(false)}
                            >
                              Save Secondary Triage
                            </Button>
                            <Button variant="outline" onClick={() => setShowSecondaryTriageForm(false)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {!showPrimaryTriageForm && (
                    <div className="mt-6">
                      <Button
                        size="lg"
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                        onClick={handleSubmitTriage}
                      >
                        Submit and Add to Queue
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* EMR Section */}
            {activeSection === "emr" && !selectedSubmission && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-purple-900">EMR Submissions</h2>
                  <Button
                    onClick={fetchSubmissions}
                    disabled={isLoadingSubmissions}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {isLoadingSubmissions ? "Refreshing..." : "Refresh"}
                  </Button>
                </div>

                {isLoadingSubmissions && submissions.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading submissions...</p>
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No submissions found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {submissions.map((submission) => {
                      const complaints = JSON.parse(submission.complaints || '[]')
                      const details = JSON.parse(submission.details || '{}')
                      
                      return (
                        <Card
                          key={submission.id}
                          className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-purple-400"
                          onClick={() => setSelectedSubmission(submission)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">ID: {submission.id}</p>
                                <p className="text-sm font-semibold text-purple-900">
                                  {details.gender}, {details.age} years
                                </p>
                              </div>
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold ${
                                  submission.triage_zone === "RED"
                                    ? "bg-red-100 text-red-800 border-2 border-red-300"
                                    : submission.triage_zone === "YELLOW"
                                      ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-300"
                                      : "bg-green-100 text-green-800 border-2 border-green-300"
                                }`}
                              >
                                {submission.triage_zone}
                              </span>
                            </div>
                            
                            <div className="space-y-2">
                              <div>
                                <p className="text-xs text-gray-500">Chief Complaints:</p>
                                <p className="text-sm font-medium text-gray-900">
                                  {complaints.join(", ")}
                                </p>
                              </div>
                              
                              <div>
                                <p className="text-xs text-gray-500">Created:</p>
                                <p className="text-sm text-gray-700">{submission.created_at}</p>
                              </div>
                              
                              <div className="pt-2 border-t">
                                <p className="text-xs text-gray-500 mb-1">AI Summary:</p>
                                <p className="text-sm text-gray-700 line-clamp-3">
                                  {submission.ai_summary}
                                </p>
                              </div>
                            </div>
                            
                            <div className="mt-3 pt-3 border-t">
                              <p className="text-xs text-purple-600 font-medium text-center">
                                Click to view details →
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* EMR Detailed View */}
            {activeSection === "emr" && selectedSubmission && (
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedSubmission(null)}
                    className="flex items-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to List
                  </Button>
                  <h2 className="text-2xl font-bold text-purple-900">
                    Submission Details - ID: {selectedSubmission.id}
                  </h2>
                </div>

                {(() => {
                  const complaints = JSON.parse(selectedSubmission.complaints || '[]')
                  const details = JSON.parse(selectedSubmission.details || '{}')
                  
                  return (
                    <div className="space-y-6">
                      {/* Header Card */}
                      <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-xl font-bold text-purple-900 mb-2">
                                Patient Information
                              </h3>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <p className="text-gray-500">Age</p>
                                  <p className="font-semibold text-gray-900">{details.age} years</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Gender</p>
                                  <p className="font-semibold text-gray-900">{details.gender}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">LMP</p>
                                  <p className="font-semibold text-gray-900">{details.lmp || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Created</p>
                                  <p className="font-semibold text-gray-900">{selectedSubmission.created_at}</p>
                                </div>
                              </div>
                            </div>
                            <span
                              className={`px-4 py-2 rounded-lg text-sm font-bold ${
                                selectedSubmission.triage_zone === "RED"
                                  ? "bg-red-100 text-red-800 border-2 border-red-300"
                                  : selectedSubmission.triage_zone === "YELLOW"
                                    ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-300"
                                    : "bg-green-100 text-green-800 border-2 border-green-300"
                              }`}
                            >
                              {selectedSubmission.triage_zone}
                            </span>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Chief Complaints */}
                      <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold text-purple-900 mb-3">Chief Complaints</h3>
                          <div className="flex flex-wrap gap-2">
                            {complaints.map((complaint: string, index: number) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
                              >
                                {complaint}
                              </span>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      {/* Medical History */}
                      <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold text-purple-900 mb-4">Medical History</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-500 mb-1">Comorbidities</p>
                              <p className="font-medium text-gray-900">
                                {Array.isArray(details.comorbids) 
                                  ? details.comorbids.join(", ") 
                                  : details.comorbids || 'None'}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500 mb-1">Surgical History</p>
                              <p className="font-medium text-gray-900">{details.surgical_history || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500 mb-1">Allergy History</p>
                              <p className="font-medium text-gray-900">{details.allergy_history || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500 mb-1">Current Medications</p>
                              <p className="font-medium text-gray-900">{details.medications || 'N/A'}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Headache Details (if present) */}
                      {(details.h_onset || details.h_location || details.h_feel || details.h_score) && (
                        <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
                          <CardContent className="p-6">
                            <h3 className="text-lg font-bold text-purple-900 mb-4">Symptom Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {details.h_onset && (
                                <div>
                                  <p className="text-sm text-gray-500 mb-1">Onset</p>
                                  <p className="font-medium text-gray-900">{details.h_onset}</p>
                                </div>
                              )}
                              {details.h_location && (
                                <div>
                                  <p className="text-sm text-gray-500 mb-1">Location</p>
                                  <p className="font-medium text-gray-900">
                                    {Array.isArray(details.h_location) 
                                      ? details.h_location.join(", ") 
                                      : details.h_location}
                                  </p>
                                </div>
                              )}
                              {details.h_feel && (
                                <div>
                                  <p className="text-sm text-gray-500 mb-1">Character</p>
                                  <p className="font-medium text-gray-900">
                                    {Array.isArray(details.h_feel) 
                                      ? details.h_feel.join(", ") 
                                      : details.h_feel}
                                  </p>
                                </div>
                              )}
                              {details.h_score && (
                                <div>
                                  <p className="text-sm text-gray-500 mb-1">Pain Score</p>
                                  <p className="font-medium text-gray-900">{details.h_score}/10</p>
                                </div>
                              )}
                              {details.h_assoc && (
                                <div className="md:col-span-2">
                                  <p className="text-sm text-gray-500 mb-1">Associated Symptoms</p>
                                  <p className="font-medium text-gray-900">
                                    {Array.isArray(details.h_assoc) 
                                      ? details.h_assoc.join(", ") 
                                      : details.h_assoc}
                                  </p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* AI Summary */}
                      <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                            <Activity className="w-5 h-5" />
                            AI Clinical Summary
                          </h3>
                          <p className="text-gray-800 leading-relaxed">{selectedSubmission.ai_summary}</p>
                        </CardContent>
                      </Card>
                    </div>
                  )
                })()}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-purple-200 px-6 py-3 text-xs text-muted-foreground flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4" />
            <span>IP: 192.168.1.100</span>
          </div>
          <span>Workstation: Not Specified</span>
        </div>
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4" />
          <span>Pusat Perubatan Universiti Malaya</span>
        </div>
      </footer>
    </div>
  )
}

interface SidebarItemProps {
  icon: React.ElementType
  label: string
  active?: boolean
  onClick?: () => void
}

function SidebarItem({ icon: Icon, label, active, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left ${
        active ? "bg-purple-300 text-purple-900 font-medium" : "text-purple-900 hover:bg-purple-200"
      }`}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="text-sm">{label}</span>
    </button>
  )
}
