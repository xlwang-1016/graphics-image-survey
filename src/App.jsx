import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LockKeyhole,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { allSurveys, getQuestionList } from './data/surveys.js';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';

function Landing({ onChoose }) {
  return (
    <main className="page-shell landing-shell">
      <header className="site-header">
        <div className="brand-mark"><ClipboardList size={21} /></div>
        <div>
          <div className="brand-name">课程调查研究</div>
          <div className="brand-caption">匿名问卷 · 学术研究</div>
        </div>
        <span className="header-pill"><LockKeyhole size={13} /> 匿名填写</span>
      </header>

      <section className="hero">
        <div className="eyebrow">VOCATIONAL EDUCATION · QUESTIONNAIRE</div>
        <h1>中职《图形图像处理》<br /><span>课程教学与学习现状调查</span></h1>
        <p className="hero-copy">
          本调查用于了解课程教学实施、学习体验与实际困难，为课程教学方法改进提供研究依据。
          请根据真实情况作答，感谢你的参与。
        </p>
        <div className="hero-meta">
          <span><ShieldCheck size={16} /> 匿名参与</span>
          <span><ClipboardList size={16} /> 两份独立问卷</span>
          <span><Users size={16} /> 教师与学生均可填写</span>
        </div>
      </section>

      <section className="choice-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">SELECT A QUESTIONNAIRE</div>
            <h2>请选择问卷类型</h2>
          </div>
          <span className="small-muted">请勿重复提交</span>
        </div>
        <div className="choice-grid">
          <button className="choice-card teacher-card" onClick={() => onChoose('teacher')}>
            <div className="choice-icon"><GraduationCap size={25} /></div>
            <div className="choice-label">TEACHER SURVEY</div>
            <h3>教师问卷</h3>
            <p>了解课程教学目标、教学内容、课堂实施、教学评价及改进需求。</p>
            <span className="choice-action">进入教师问卷 <ArrowRight size={17} /></span>
          </button>
          <button className="choice-card student-card" onClick={() => onChoose('student')}>
            <div className="choice-icon"><Users size={25} /></div>
            <div className="choice-label">STUDENT SURVEY</div>
            <h3>学生问卷</h3>
            <p>了解课程认知、课堂组织、技能掌握、岗位认知及学习困难。</p>
            <span className="choice-action">进入学生问卷 <ArrowRight size={17} /></span>
          </button>
        </div>
      </section>

      <section className="privacy-strip">
        <div className="privacy-icon"><LockKeyhole size={19} /></div>
        <div>
          <strong>匿名与数据保护</strong>
          <p>问卷不要求填写姓名、手机号等身份信息。提交内容仅用于学术研究，其他填写者无法查看答卷。</p>
        </div>
      </section>
      <footer className="site-footer">中职《图形图像处理》课程教学研究 · 问卷调查</footer>
    </main>
  );
}

function Question({ question, value, onChange }) {
  const selected = Array.isArray(value) ? value : [];
  return (
    <article className="question-card">
      <div className="question-topline">
        <span className={`question-type ${question.type === 'multi' ? 'multi-type' : ''}`}>
          {question.type === 'multi' ? '多选题' : question.type === 'text' ? '开放题 · 选填' : '单选题'}
        </span>
        {question.required && <span className="required-mark">必答</span>}
      </div>
      <h3 className="question-title">{question.title}</h3>
      {question.type === 'text' ? (
        <textarea
          className="answer-textarea"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder={question.placeholder}
          rows={4}
          maxLength={2000}
        />
      ) : (
        <div className={`option-list ${question.type === 'multi' ? 'multi-list' : ''}`}>
          {question.options.map((option) => {
            const checked = question.type === 'multi'
              ? selected.includes(option.value)
              : value === option.value;
            return (
              <label className={`option-row ${checked ? 'option-selected' : ''}`} key={option.value}>
                <input
                  type={question.type === 'multi' ? 'checkbox' : 'radio'}
                  name={question.id}
                  checked={checked}
                  onChange={() => {
                    if (question.type === 'multi') {
                      onChange(checked
                        ? selected.filter((item) => item !== option.value)
                        : [...selected, option.value]);
                    } else {
                      onChange(option.value);
                    }
                  }}
                />
                <span className="option-letter">{option.value}</span>
                <span className="option-label">{option.label}</span>
                <span className="option-indicator" />
              </label>
            );
          })}
        </div>
      )}
    </article>
  );
}

function Success({ onHome }) {
  return (
    <main className="page-shell success-shell">
      <div className="success-card">
        <div className="success-icon"><CheckCircle2 size={42} /></div>
        <div className="eyebrow">SUBMISSION RECEIVED</div>
        <h1>提交成功</h1>
        <p>感谢你的认真填写。问卷答卷已成功提交，相关数据将仅用于学术研究和课程教学改进。</p>
        <button className="primary-button" onClick={onHome}>返回问卷首页 <ArrowRight size={17} /></button>
      </div>
    </main>
  );
}

export default function App() {
  const [surveyKey, setSurveyKey] = useState(null);
  const [answers, setAnswers] = useState({});
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const survey = surveyKey ? allSurveys[surveyKey] : null;
  const questions = useMemo(() => survey ? getQuestionList(survey) : [], [survey]);
  const answeredRequired = questions.filter((q) => q.required && (
    q.type === 'multi' ? Array.isArray(answers[q.id]) && answers[q.id].length > 0 : Boolean(answers[q.id])
  )).length;
  const requiredTotal = questions.filter((q) => q.required).length;
  const progress = requiredTotal ? Math.round((answeredRequired / requiredTotal) * 100) : 0;

  const goHome = () => {
    setSurveyKey(null);
    setAnswers({});
    setConsent(false);
    setSubmitted(false);
    setSubmitting(false);
    setError('');
  };

  const chooseSurvey = (key) => {
    setSurveyKey(key);
    setAnswers({});
    setConsent(false);
    setError('');
  };

  const setAnswer = (id, value) => {
    setAnswers((previous) => ({ ...previous, [id]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!consent) {
      setError('请先确认已阅读问卷说明并自愿参与。');
      return;
    }
    const missing = questions.find((q) => q.required && (
      q.type === 'multi' ? !Array.isArray(answers[q.id]) || answers[q.id].length === 0 : !answers[q.id]
    ));
    if (missing) {
      setError(`还有必答题未完成，请检查“${missing.title}”。`);
      document.getElementById(missing.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setError('问卷系统尚未连接数据库。网站管理员需要先完成 Supabase 配置。');
      return;
    }
    setSubmitting(true);
    try {
      const { error: submitError } = await supabase
        .from('survey_submissions')
        .insert({ survey_type: survey.type, answers, consent: true });
      if (submitError) throw submitError;
      setSubmitted(true);
    } catch (submitError) {
      console.error('Survey submission failed:', submitError);
      setError('提交暂时未成功，请检查网络连接后重试。如果问题持续存在，请联系问卷发布者。');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) return <Success onHome={goHome} />;
  if (!survey) return <Landing onChoose={chooseSurvey} />;

  return (
    <main className="page-shell form-shell">
      <header className="form-header">
        <button className="back-button" onClick={goHome}><ArrowLeft size={17} /> 返回首页</button>
        <span className="header-pill"><LockKeyhole size={13} /> 匿名填写</span>
      </header>

      <section className="form-intro-card">
        <div className="eyebrow">{survey.audience.toUpperCase()} QUESTIONNAIRE</div>
        <h1>{survey.title}</h1>
        <p className="intro-copy">{survey.introduction}</p>
        <div className="form-meta-row">
          <span><ShieldCheck size={15} /> 匿名调查</span>
          <span><ClipboardList size={15} /> 请按实际情况作答</span>
          <span>带有“必答”标记的题目需完成</span>
        </div>
      </section>

      <div className="progress-card">
        <div className="progress-label-row">
          <span>填写进度</span>
          <strong>{answeredRequired} / {requiredTotal} 道必答题</strong>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {survey.sections.map((section, sectionIndex) => (
          <section className="survey-section" key={section.title}>
            <div className="section-title-row">
              <span className="section-number">0{sectionIndex + 1}</span>
              <h2>{section.title}</h2>
            </div>
            {section.questions.map((question) => (
              <div id={question.id} key={question.id}>
                <Question
                  question={question}
                  value={answers[question.id]}
                  onChange={(value) => setAnswer(question.id, value)}
                />
              </div>
            ))}
          </section>
        ))}

        <section className="consent-card">
          <div className="consent-heading"><ShieldCheck size={19} /> 参与说明与知情确认</div>
          <p>本问卷采用匿名方式。问卷本身不要求填写姓名、手机号等身份信息，答卷仅用于学术研究和课程教学改进。提交即表示你已阅读上述说明并自愿参与。</p>
          <label className="consent-check">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>我已阅读问卷说明，并自愿参与本次调查。</span>
          </label>
        </section>

        {error && <div className="error-message" role="alert">{error}</div>}
        <div className="submit-area">
          <button className="primary-button submit-button" type="submit" disabled={submitting}>
            {submitting ? '正在提交…' : '确认并提交问卷'} <Send size={16} />
          </button>
          <p>提交前请检查答案。成功提交后，页面将显示确认信息。</p>
        </div>
      </form>
      <footer className="site-footer">问卷数据仅用于学术研究 · 请勿在公开场合传播个人答卷</footer>
    </main>
  );
}
