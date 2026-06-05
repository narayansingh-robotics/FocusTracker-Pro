import { useState } from 'react'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { useAppStore, type RoboticsSkill, type RoboticsProject } from '@renderer/stores/appStore'
import { SectionCard, StatCardPro, EmptyStateCard, ResetButton } from '@renderer/components/ui/PremiumComponents'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { AlertTriangle, Target, CheckCircle, TrendingUp, Trash2, BrainCircuit, Briefcase, Zap, BookOpen, TerminalSquare, Cpu, Layers, Link2 } from 'lucide-react'

const ROADMAP_CATEGORIES = {
  'Programming Foundations': ['Python', 'OOP', 'Git', 'GitHub'],
  'AI Foundations': ['NumPy', 'Pandas', 'Statistics', 'Machine Learning'],
  'Advanced AI': ['Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'LLM Fundamentals'],
  'Robotics Foundations': ['Arduino', 'Sensors', 'Electronics', 'Embedded Systems'],
  'Advanced Robotics': ['ROS', 'Computer Vision', 'SLAM', 'Autonomous Systems']
}

export function RoboticsAIPage(): JSX.Element {
  const {
    roboticsHours,
    setRoboticsHours,
    resetRobotics,
    roboticsCourses,
    roboticsSkills,
    roboticsProjects,
    roboticsRoadmap,
    hasPortfolio,
    hasResume,
    toggleRoboticsRoadmap,
    togglePortfolio,
    toggleResume,
    addRoboticsCourse,
    deleteRoboticsCourse,
    addRoboticsSkill,
    deleteRoboticsSkill,
    addRoboticsProject,
    updateRoboticsProject,
    deleteRoboticsProject,
    roboticsStreak
  } = useAppStore()

  const [showResetModal, setShowResetModal] = useState(false)
  const [targetPath, setTargetPath] = useState('AI Engineer')

  const [showCourseForm, setShowCourseForm] = useState(false)
  const [courseForm, setCourseForm] = useState({ title: '', provider: '', progress: 0, certificateLink: '', completionDate: '' })

  const [showSkillForm, setShowSkillForm] = useState(false)
  const [skillForm, setSkillForm] = useState({ name: '', level: 'Beginner' as RoboticsSkill['level'], category: 'Programming' })

  const [showProjectForm, setShowProjectForm] = useState(false)
  const [projectForm, setProjectForm] = useState({ title: '', description: '', status: 'planning' as RoboticsProject['status'], category: 'AI' })

  const completedCourses = roboticsCourses.filter((c) => c.completed).length
  const completedProjects = roboticsProjects.filter((p) => p.status === 'completed').length
  const activeProjects = roboticsProjects.filter((p) => p.status === 'in-progress').length

  // Advanced Calculations
  const totalRoadmapItems = 22
  const completedRoadmapItems = Object.values(roboticsRoadmap).filter(Boolean).length
  const roadmapProgress = Math.round((completedRoadmapItems / totalRoadmapItems) * 100)

  const careerProgress = Math.min(100, Math.round(
    (roadmapProgress * 0.4) +
    (Math.min(roboticsSkills.length / 15, 1) * 30) +
    (Math.min(completedProjects / 5, 1) * 30)
  ))

  const internshipReadiness = Math.min(100, Math.round(
    (Math.min(completedProjects / 5, 1) * 35) +
    (Math.min(roboticsSkills.length / 15, 1) * 25) +
    (roadmapProgress * 0.20) +
    (hasPortfolio ? 10 : 0) +
    (hasResume ? 10 : 0)
  ))

  const currentLevel = careerProgress < 30 ? 'Beginner' : careerProgress < 70 ? 'Intermediate' : 'Advanced'

  // AI Coach Logic
  let aiRecommendation = ""
  if (roboticsProjects.length === 0) {
    aiRecommendation = "You have no projects yet. Build your first AI or Robotics project to apply your knowledge practically."
  } else if (!roboticsRoadmap['Python']) {
    aiRecommendation = "Python is the foundation. Start your journey by completing the Python milestone."
  } else if (roboticsRoadmap['Python'] && !roboticsRoadmap['Machine Learning']) {
    aiRecommendation = "Python completed. Next recommended milestone: Machine Learning."
  } else if (completedProjects < 3) {
    aiRecommendation = `Complete ${3 - completedProjects} more projects to significantly improve your internship readiness score.`
  } else if (!hasResume || !hasPortfolio) {
    aiRecommendation = "Your technical skills are looking great. Now, build your portfolio and resume to start applying."
  } else {
    aiRecommendation = "You are well on track for an internship! Keep building advanced projects and refining your skills."
  }

  const localAchievements = [
    { id: 'first-skill', title: 'First Skill', icon: '🧠', unlocked: roboticsSkills.length >= 1 },
    { id: 'first-project', title: 'First Project', icon: '🛠️', unlocked: completedProjects >= 1 },
    { id: '10-hours', title: '10 Hours', icon: '⏱️', unlocked: roboticsHours >= 10 },
    { id: '50-hours', title: '50 Hours', icon: '🔥', unlocked: roboticsHours >= 50 },
    { id: '5-projects', title: '5 Projects', icon: '🏆', unlocked: completedProjects >= 5 },
  ]

  const skillProgressMap = { 'Beginner': 25, 'Intermediate': 50, 'Advanced': 75, 'Expert': 100 }

  const getSkillColor = (level: RoboticsSkill['level']) => {
    if (level === 'Expert') return 'text-purple-400 bg-purple-400/10 border-purple-400/20'
    if (level === 'Advanced') return 'text-pink-400 bg-pink-400/10 border-pink-400/20'
    if (level === 'Intermediate') return 'text-blue-400 bg-blue-400/10 border-blue-400/20'
    return 'text-green-400 bg-green-400/10 border-green-400/20'
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <PageHeader title="Robotics & AI Command Center" subtitle="Your personal career operating system." />
        <div className="flex items-center gap-4">
          <select value={targetPath} onChange={e => setTargetPath(e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm font-semibold text-white outline-none focus:border-blue-500">
            <option>AI Engineer</option>
            <option>Robotics Engineer</option>
            <option>ML Engineer</option>
            <option>Computer Vision Engineer</option>
            <option>Embedded Systems Engineer</option>
          </select>
          <ResetButton onClick={() => setShowResetModal(true)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCardPro label="Career Progress" value={`${careerProgress}%`} icon={TrendingUp} colorClass="text-blue-500" />
        <StatCardPro label="Current Level" value={currentLevel} icon={BrainCircuit} colorClass="text-purple-500" />
        <StatCardPro label="Internship Ready" value={`${internshipReadiness}%`} icon={Briefcase} colorClass="text-green-500" />
        <StatCardPro label="Learning Streak" value={roboticsStreak} suffix="Days" icon={Zap} colorClass="text-orange-500" />
      </div>

      <SectionCard className="border-blue-500/20 bg-gradient-to-br from-blue-900/20 to-purple-900/20">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400"><BrainCircuit size={24} /></div>
          <div>
            <h3 className="text-lg font-semibold text-white">AI Career Coach</h3>
            <p className="mt-1 text-sm text-white/70">{aiRecommendation}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={<span className="flex items-center gap-2"><Target className="text-blue-400" size={20} /> Analytics Summary</span>}>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-center"><p className="text-xs text-white/50 uppercase">Skills</p><p className="text-xl font-bold text-white mt-1">{roboticsSkills.length}</p></div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-center"><p className="text-xs text-white/50 uppercase">Projects</p><p className="text-xl font-bold text-white mt-1">{completedProjects}</p></div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-center"><p className="text-xs text-white/50 uppercase">Roadmap</p><p className="text-xl font-bold text-white mt-1">{roadmapProgress}%</p></div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-center"><p className="text-xs text-white/50 uppercase">Certs</p><p className="text-xl font-bold text-white mt-1">{completedCourses}</p></div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-center"><p className="text-xs text-white/50 uppercase">Hours</p><p className="text-xl font-bold text-white mt-1">{roboticsHours}</p></div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 text-center"><p className="text-xs text-white/50 uppercase">Readiness</p><p className="text-xl font-bold text-white mt-1">{internshipReadiness}%</p></div>
        </div>
        <div className="mt-4 flex items-center gap-4 border-t border-white/10 pt-4">
          <label className="text-sm text-white/60">Log additional learning hours manually:</label>
          <input type="number" min={0} value={roboticsHours} onChange={(e) => setRoboticsHours(parseFloat(e.target.value) || 0)} className="w-24 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none" />
        </div>
      </SectionCard>

      <SectionCard title={<span className="flex items-center gap-2"><Briefcase className="text-green-400" size={20} /> Internship Readiness Engine</span>}>
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="flex justify-center w-full md:w-auto">
            <ProgressRing value={internshipReadiness} label={`${internshipReadiness}%`} sublabel="Ready" size={160} strokeWidth={12} />
          </div>
          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
            <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex flex-col justify-between">
              <span className="text-xs uppercase text-white/50">Projects</span>
              <p className={`text-lg font-bold mt-2 ${completedProjects >= 5 ? 'text-green-400' : 'text-white'}`}>{completedProjects} / 5</p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex flex-col justify-between">
              <span className="text-xs uppercase text-white/50">Skills</span>
              <p className={`text-lg font-bold mt-2 ${roboticsSkills.length >= 15 ? 'text-green-400' : 'text-white'}`}>{roboticsSkills.length} / 15</p>
            </div>
            <button onClick={togglePortfolio} className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between ${hasPortfolio ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
              <span className="text-xs uppercase text-white/50">Portfolio</span>
              <p className={`text-sm font-bold mt-2 ${hasPortfolio ? 'text-green-400' : 'text-orange-400'}`}>{hasPortfolio ? 'Completed' : 'Missing'}</p>
            </button>
            <button onClick={toggleResume} className={`p-4 rounded-xl border text-left transition-colors flex flex-col justify-between ${hasResume ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
              <span className="text-xs uppercase text-white/50">Resume</span>
              <p className={`text-sm font-bold mt-2 ${hasResume ? 'text-green-400' : 'text-orange-400'}`}>{hasResume ? 'Completed' : 'Missing'}</p>
            </button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={<span className="flex items-center gap-2"><Layers className="text-purple-400" size={20} /> Professional Roadmap System</span>}>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Object.entries(ROADMAP_CATEGORIES).map(([category, skills]) => (
            <div key={category}>
              <h4 className="text-sm font-bold text-white/80 mb-4 tracking-wide">{category}</h4>
              <div className="space-y-3">
                {skills.map(skill => (
                  <label key={skill} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors border ${roboticsRoadmap[skill] ? 'bg-green-500 border-green-500 text-black' : 'border-white/20 bg-black/20 group-hover:border-white/40'}`}>
                      {roboticsRoadmap[skill] && <CheckCircle size={14} strokeWidth={3} />}
                    </div>
                    <span className={`text-sm transition-colors ${roboticsRoadmap[skill] ? 'text-white/40 line-through' : 'text-white/70 group-hover:text-white'}`}>{skill}</span>
                    <input type="checkbox" className="hidden" checked={!!roboticsRoadmap[skill]} onChange={() => toggleRoboticsRoadmap(skill)} />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard className="flex flex-col" title={
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-2"><Cpu className="text-blue-400" size={20} /> Skill Command Center</span>
            <button onClick={() => setShowSkillForm(!showSkillForm)} className="text-sm font-normal text-blue-400 hover:text-blue-300">
              {showSkillForm ? 'Cancel' : '+ Add Skill'}
            </button>
          </div>
        }>
          {showSkillForm && (
            <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-4 border border-white/10">
              <input value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} placeholder="Skill Name (e.g. Python)" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <div className="flex gap-3">
                <select value={skillForm.category} onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })} className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none">
                  <option value="Programming">Programming</option>
                  <option value="AI & ML">AI & ML</option>
                  <option value="Robotics">Robotics</option>
                  <option value="Tools">Tools</option>
                </select>
                <select value={skillForm.level} onChange={(e) => setSkillForm({ ...skillForm, level: e.target.value as RoboticsSkill['level'] })} className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none">
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
              <button onClick={() => { if (!skillForm.name.trim()) return; addRoboticsSkill({ name: skillForm.name, level: skillForm.level, category: skillForm.category }); setSkillForm({ name: '', level: 'Beginner', category: 'Programming' }); setShowSkillForm(false); }} className="rounded-lg bg-blue-500 py-2 text-sm font-bold text-white transition hover:bg-blue-400">Save Skill</button>
            </div>
          )}

          {roboticsSkills.length === 0 && !showSkillForm ? (
            <EmptyStateCard
              icon="◆"
              title="No skills tracked"
              description="Add skills to visualize your Robotics & AI progress."
              action={<div className="mt-4 flex flex-wrap justify-center gap-2"><button className="btn-ghost text-xs py-1" onClick={() => { setSkillForm({ ...skillForm, name: 'Python', category: 'Programming' }); setShowSkillForm(true); }}>+ Python</button><button className="btn-ghost text-xs py-1" onClick={() => { setSkillForm({ ...skillForm, name: 'Git', category: 'Tools' }); setShowSkillForm(true); }}>+ Git</button></div>}
            />
          ) : (
            <div className="space-y-4">
              {roboticsSkills.map((skill) => (
                <div key={skill.id} className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">{skill.name}</h4>
                      <span className="text-xs text-white/50">{skill.category || 'Skill'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded border text-[10px] uppercase font-bold tracking-wider ${getSkillColor(skill.level)}`}>{skill.level}</span>
                      <button onClick={() => deleteRoboticsSkill(skill.id)} className="text-white/30 hover:text-red-400 transition"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" style={{ width: `${skillProgressMap[skill.level]}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard className="flex flex-col" title={
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-2"><TerminalSquare className="text-pink-400" size={20} /> Project Command Center</span>
            <button onClick={() => setShowProjectForm(!showProjectForm)} className="text-sm font-normal text-blue-400 hover:text-blue-300">
              {showProjectForm ? 'Cancel' : '+ Add Project'}
            </button>
          </div>
        }>
          <div className="flex items-center gap-6 mb-6 pb-6 border-b border-white/10">
            <div><p className="text-xs text-white/50 uppercase">Total</p><p className="text-xl font-bold text-white">{roboticsProjects.length}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Active</p><p className="text-xl font-bold text-blue-400">{activeProjects}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Completed</p><p className="text-xl font-bold text-green-400">{completedProjects}</p></div>
          </div>

          {showProjectForm && (
            <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-4 border border-white/10">
              <input value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} placeholder="Project Title" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <select value={projectForm.category} onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none">
                <option value="AI">AI</option>
                <option value="ML">ML</option>
                <option value="Robotics">Robotics</option>
                <option value="Computer Vision">Computer Vision</option>
                <option value="IoT">IoT</option>
              </select>
              <textarea value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} placeholder="Short description..." rows={2} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <div className="flex gap-3">
                <select value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as RoboticsProject['status'] })} className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none">
                  <option value="planning">Planning</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                <button onClick={() => { if (!projectForm.title.trim()) return; addRoboticsProject({ title: projectForm.title, description: projectForm.description, status: projectForm.status, category: projectForm.category }); setProjectForm({ title: '', description: '', status: 'planning', category: 'AI' }); setShowProjectForm(false); }} className="rounded-lg bg-blue-500 px-6 font-bold text-white transition hover:bg-blue-400">Save Project</button>
              </div>
            </div>
          )}

          {roboticsProjects.length === 0 && !showProjectForm ? (
            <EmptyStateCard
              icon="🤖"
              title="No projects yet"
              description="Start your first robotics or AI project to track it here."
              action={<div className="mt-4 flex flex-wrap justify-center gap-2"><button className="btn-ghost text-xs py-1" onClick={() => { setProjectForm({ ...projectForm, title: 'AI Chatbot', category: 'AI' }); setShowProjectForm(true); }}>+ AI Chatbot</button><button className="btn-ghost text-xs py-1" onClick={() => { setProjectForm({ ...projectForm, title: 'Face Recognition System', category: 'Computer Vision' }); setShowProjectForm(true); }}>+ Face Recognition</button></div>}
            />
          ) : (
            <div className="grid gap-4">
              {roboticsProjects.map((project) => (
                <div key={project.id} className="flex flex-col justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-4 transition-all hover:bg-white/[0.05]">
                  <div>
                    <div className="mb-2 flex items-start justify-between">
                      <h4 className="font-semibold text-white">{project.title}</h4>
                      <button onClick={() => deleteRoboticsProject(project.id)} className="text-red-400/50 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                    </div>
                    <span className="text-xs text-white/40 uppercase tracking-wider">{project.category || 'Project'}</span>
                    <p className="text-xs leading-relaxed text-white/60 line-clamp-3">{project.description}</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${project.status === 'completed' ? 'bg-green-500' : project.status === 'in-progress' ? 'bg-blue-500' : 'bg-orange-500'}`} />
                    <select
                      value={project.status}
                      onChange={(e) => updateRoboticsProject(project.id, e.target.value as RoboticsProject['status'])}
                      className="flex-1 rounded-lg border border-transparent bg-transparent py-1 text-xs font-medium text-white/80 outline-none focus:border-white/10 focus:bg-black/40"
                    >
                      <option value="planning">Planning</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard title={
        <div className="flex w-full items-center justify-between">
          <span className="flex items-center gap-2"><BookOpen className="text-yellow-400" size={20} /> Certification Center</span>
          <button onClick={() => setShowCourseForm(!showCourseForm)} className="text-sm font-normal text-blue-400 hover:text-blue-300">
            {showCourseForm ? 'Cancel' : '+ Add Certificate'}
          </button>
        </div>
      }>
        {showCourseForm && (
          <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-4 border border-white/10">
            <input value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} placeholder="Certificate Name (e.g. Machine Learning Specialization)" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
            <div className="grid grid-cols-2 gap-3">
              <input value={courseForm.provider} onChange={(e) => setCourseForm({ ...courseForm, provider: e.target.value })} placeholder="Provider (e.g. Coursera)" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <input type="date" value={courseForm.completionDate} onChange={(e) => setCourseForm({ ...courseForm, completionDate: e.target.value })} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
            </div>
            <input value={courseForm.certificateLink} onChange={(e) => setCourseForm({ ...courseForm, certificateLink: e.target.value })} placeholder="Credential URL (Optional)" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
            <button onClick={() => { if (!courseForm.title.trim()) return; addRoboticsCourse({ title: courseForm.title, provider: courseForm.provider, progress: 100, certificateLink: courseForm.certificateLink, completionDate: courseForm.completionDate }); setCourseForm({ title: '', provider: '', progress: 0, certificateLink: '', completionDate: '' }); setShowCourseForm(false); }} className="rounded-lg bg-blue-500 py-2 text-sm font-bold text-white transition hover:bg-blue-400">Save Certificate</button>
          </div>
        )}

        {roboticsCourses.filter(c => c.completed).length === 0 && !showCourseForm ? (
          <EmptyStateCard icon="🎓" title="No certifications yet" description="Earn and track professional certificates to boost your internship readiness." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {roboticsCourses.filter(c => c.completed).map((course) => (
              <div key={course.id} className="flex flex-col justify-between gap-3 rounded-xl border border-yellow-500/20 bg-gradient-to-br from-yellow-500/10 to-transparent p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-yellow-500">{course.title}</h4>
                    <p className="text-xs text-white/50 mt-1">{course.provider}</p>
                  </div>
                  <button onClick={() => deleteRoboticsCourse(course.id)} className="text-red-400/50 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                  <span className="text-xs text-white/40">{course.completionDate || 'Completed'}</span>
                  {course.certificateLink && <a href={course.certificateLink} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline flex items-center gap-1"><Link2 size={12} /> View Credential</a>}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Career Milestones">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {localAchievements.map(a => (
            <div key={a.id} className={`p-4 rounded-2xl border text-center transition-all ${a.unlocked ? 'bg-yellow-500/10 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : 'bg-white/5 border-white/5 grayscale opacity-50'}`}>
              <div className="text-3xl mb-2">{a.icon}</div>
              <p className={`text-xs font-bold ${a.unlocked ? 'text-yellow-400' : 'text-white/60'}`}>{a.title}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Universal Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
              <AlertTriangle size={32} />
            </div>
            <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Robotics Data?</h3>
            <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset your robotics learning progress? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
              <button onClick={() => { resetRobotics(); setShowResetModal(false); }} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
