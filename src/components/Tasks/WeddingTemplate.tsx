import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';

interface WeddingTemplateProps {
  onClose: () => void;
}

// Pre-defined wedding tasks template
const WEDDING_TASKS_TEMPLATE = [
  // 12+ months before
  {
    category: 'תכנון ראשוני',
    timeframe: '12+ חודשים לפני',
    tasks: [
      { title: 'קביעת תאריך החתונה', description: 'בחירת תאריך וויוצאי מספר חלופות', priority: 'high' },
      { title: 'קביעת תקציב ראשוני', description: 'הערכת התקציב הכולל וחלוקה לקטגוריות', priority: 'high' },
      { title: 'הכנת רשימת אורחים ראשונית', description: 'רשימה גסה של מספר האורחים', priority: 'medium' },
      { title: 'בחירת אולם/מקום לחתונה', description: 'סיור באולמים והזמנות ראשוניות', priority: 'high' }
    ]
  },
  // 9-12 months before
  {
    category: 'הזמנות בסיסיות',
    timeframe: '9-12 חודשים לפני',
    tasks: [
      { title: 'הזמנת אולם חתונות', description: 'חתימה על חוזה ותשלום מקדמה', priority: 'high' },
      { title: 'הזמנת רב/גורם מכבד', description: 'תיאום עם הרב או הגורם המכבד', priority: 'high' },
      { title: 'הזמנת צלם ווידאו', description: 'בחירה והזמנה של צוות צילום', priority: 'high' },
      { title: 'בחירת שמלת כלה', description: 'קניית שמלה (יכול לקחת זמן להתאמות)', priority: 'high' },
      { title: 'הזמנת חליפה לחתן', description: 'בחירה והזמנה של חליפה', priority: 'medium' }
    ]
  },
  // 6-9 months before
  {
    category: 'שירותים מקצועיים',
    timeframe: '6-9 חודשים לפני',
    tasks: [
      { title: 'הזמנת קייטרינג', description: 'בחירת תפריט וחתימה על חוזה', priority: 'high' },
      { title: 'הזמנת תזמורת/דיג\'יי', description: 'בחירה והזמנה של מוזיקה לחתונה', priority: 'high' },
      { title: 'הזמנת פרחים ועיצוב', description: 'בחירת מעצב ופרחים לחתונה', priority: 'medium' },
      { title: 'הזמנת איפור ועיצוב שיער', description: 'הזמנה של מאפרת ומעצב שיער', priority: 'medium' },
      { title: 'הזמנת הסעות', description: 'רכב לזוג ואולי לאורחים', priority: 'low' }
    ]
  },
  // 3-6 months before
  {
    category: 'הכנות מתקדמות',
    timeframe: '3-6 חודשים לפני',
    tasks: [
      { title: 'עיצוב והדפסת הזמנות', description: 'עיצוב גרפי והדפסה של ההזמנות', priority: 'high' },
      { title: 'רישום לרישוי נישואין', description: 'רישום ברבנות לקבלת רישיון נישואין', priority: 'high' },
      { title: 'בחירת טבעות נישואין', description: 'קנייה או הזמנה של טבעות', priority: 'medium' },
      { title: 'תכנון ירח דבש', description: 'הזמנות טיסות ומלונות', priority: 'medium' },
      { title: 'התאמות שמלה סופיות', description: 'מדידות וההתאמות האחרונות', priority: 'medium' }
    ]
  },
  // 1-3 months before
  {
    category: 'פינישים',
    timeframe: '1-3 חודשים לפני',
    tasks: [
      { title: 'שליחת הזמנות לאורחים', description: 'הדבקה ושליחה של כל ההזמנות', priority: 'high' },
      { title: 'עדכון סופי של רשימת אורחים', description: 'איסוף אישורי הגעה וסיכום מספרים', priority: 'high' },
      { title: 'הזמנת עוגת חתונה', description: 'בחירה והזמנה של העוגה', priority: 'medium' },
      { title: 'קניית מתנות לחברי החתונה', description: 'מתנות לשושבינות, חברים וכו\'', priority: 'low' },
      { title: 'ארגון מסיבת רווקות/רווקים', description: 'תכנון המסיבות לפני החתונה', priority: 'low' }
    ]
  },
  // 1-4 weeks before
  {
    category: 'השבועות האחרונים',
    timeframe: '1-4 שבועות לפני',
    tasks: [
      { title: 'מסירת מספרים סופיים לקייטרינג', description: 'עדכון המספר הסופי של האורחים', priority: 'high' },
      { title: 'מסירת רשימת מוזיקה לדיג\'יי', description: 'שירים מועדפים ושירים שלא לנגן', priority: 'medium' },
      { title: 'ארגון סידורי ישיבה', description: 'חלוקת האורחים לשולחנות', priority: 'medium' },
      { title: 'הכנת דברי פתיחה', description: 'כתיבת נאום לחתונה', priority: 'low' },
      { title: 'בדיקה סופית של כל הפרטים', description: 'וידוא שכל הספקים מאושרים', priority: 'high' }
    ]
  },
  // Week of wedding
  {
    category: 'שבוע החתונה',
    timeframe: 'שבוע החתונה',
    tasks: [
      { title: 'איסוף שמלה מהתפרים', description: 'איסוף השמלה עם כל האביזרים', priority: 'high' },
      { title: 'מניקור ופדיקור', description: 'טיפוח לפני החתונה', priority: 'medium' },
      { title: 'ארגון המקום לקבלת פנים', description: 'הגדרת מקום קבלת פנים ומתנות', priority: 'medium' },
      { title: 'הכנת ערכת חירום', description: 'תפרה, מקלות ברק, מייקאפ לתיקונים', priority: 'low' },
      { title: 'בדיקה אחרונה עם כל הספקים', description: 'אישור זמנים ופרטים אחרונים', priority: 'high' }
    ]
  },
  // Day of wedding
  {
    category: 'יום החתונה',
    timeframe: 'יום החתונה',
    tasks: [
      { title: 'שינה טובה בלילה שלפני', description: 'לישון טוב ולנוח', priority: 'high' },
      { title: 'ארוחת בוקר בריאה', description: 'לאכול משהו מזין לפני החתונה', priority: 'medium' },
      { title: 'איפור ועיצוב שיער', description: 'הגעה למאפרת בזמן', priority: 'high' },
      { title: 'צילומי \'קבלת פנים\'', description: 'צילומים לפני החתונה עם המשפחה', priority: 'medium' },
      { title: 'נשימה עמוקה ונהיגה מהחתונה!', description: 'הכי חשוב - להנות מהיום שלכם!', priority: 'high' }
    ]
  }
];

const WeddingTemplate: React.FC<WeddingTemplateProps> = ({ onClose }) => {
  const { addTask } = useData();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleSelectAll = () => {
    if (selectedCategories.length === WEDDING_TASKS_TEMPLATE.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(WEDDING_TASKS_TEMPLATE.map(group => group.category));
    }
  };

  const handleImportTasks = async () => {
    if (selectedCategories.length === 0) {
      alert('אנא בחרו לפחות קטגוריה אחת');
      return;
    }

    setLoading(true);
    try {
      const tasksToImport = WEDDING_TASKS_TEMPLATE
        .filter(group => selectedCategories.includes(group.category))
        .flatMap(group => group.tasks);

      // Calculate due dates based on timeframes
      const today = new Date();
      
      for (const task of tasksToImport) {
        const group = WEDDING_TASKS_TEMPLATE.find(g => g.tasks.includes(task))!;
        let dueDate: Date | undefined;

        // Calculate approximate due date based on timeframe
        switch (group.timeframe) {
          case '12+ חודשים לפני':
            dueDate = new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000);
            break;
          case '9-12 חודשים לפני':
            dueDate = new Date(today.getTime() + 300 * 24 * 60 * 60 * 1000);
            break;
          case '6-9 חודשים לפני':
            dueDate = new Date(today.getTime() + 210 * 24 * 60 * 60 * 1000);
            break;
          case '3-6 חודשים לפני':
            dueDate = new Date(today.getTime() + 120 * 24 * 60 * 60 * 1000);
            break;
          case '1-3 חודשים לפני':
            dueDate = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
            break;
          case '1-4 שבועות לפני':
            dueDate = new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000);
            break;
          case 'שבוע החתונה':
            dueDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
            break;
          case 'יום החתונה':
            dueDate = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000);
            break;
        }

        await addTask({
          title: task.title,
          description: task.description,
          priority: task.priority as 'low' | 'medium' | 'high',
          category: group.category,
          dueDate,
          completed: false
        });
      }

      onClose();
    } catch (error) {
      console.error('Error importing tasks:', error);
      alert('שגיאה בייבוא המשימות. אנא נסו שוב.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wedding-template">
      <div className="template-header">
        <h2>📋 רשימת משימות תכנון חתונה</h2>
        <button 
          className="close-btn"
          onClick={onClose}
          disabled={loading}
        >
          ✕
        </button>
      </div>

      <div className="template-description">
        <p>
          זוהי רשימת משימות מומלצת לתכנון חתונה, מאורגנת לפי זמנים ועדיפויות.
          בחרו את הקטגוריות הרלוונטיות עבורכם ואנו נוסיף את המשימות לרשימה שלכם.
        </p>
        <div className="template-stats">
          <span>סה"כ {WEDDING_TASKS_TEMPLATE.reduce((sum, group) => sum + group.tasks.length, 0)} משימות</span>
          <span>•</span>
          <span>{WEDDING_TASKS_TEMPLATE.length} קטגוריות</span>
        </div>
      </div>

      <div className="template-controls">
        <button 
          className="btn btn-secondary"
          onClick={handleSelectAll}
        >
          {selectedCategories.length === WEDDING_TASKS_TEMPLATE.length ? 'בטל בחירה מהכל' : 'בחר הכל'}
        </button>
        <span className="selection-count">
          נבחרו {selectedCategories.length} מתוך {WEDDING_TASKS_TEMPLATE.length} קטגוריות
        </span>
      </div>

      <div className="template-content">
        {WEDDING_TASKS_TEMPLATE.map(group => (
          <div 
            key={group.category} 
            className={`category-group ${selectedCategories.includes(group.category) ? 'selected' : ''}`}
          >
            <div className="category-header">
              <label className="category-checkbox">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(group.category)}
                  onChange={() => handleCategoryToggle(group.category)}
                />
                <span className="checkmark"></span>
                <div className="category-info">
                  <h3>{group.category}</h3>
                  <span className="timeframe">{group.timeframe}</span>
                  <span className="task-count">{group.tasks.length} משימות</span>
                </div>
              </label>
            </div>
            
            <div className="category-tasks">
              {group.tasks.map((task, index) => (
                <div key={index} className="template-task">
                  <div className="task-header">
                    <span className="task-title">{task.title}</span>
                    <span className={`task-priority ${task.priority}`}>
                      {task.priority === 'high' ? '🔴' : 
                       task.priority === 'medium' ? '🟡' : '🟢'}
                    </span>
                  </div>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="template-footer">
        <div className="import-summary">
          {selectedCategories.length > 0 && (
            <p>
              ייובאו {WEDDING_TASKS_TEMPLATE
                .filter(group => selectedCategories.includes(group.category))
                .reduce((sum, group) => sum + group.tasks.length, 0)} משימות
            </p>
          )}
        </div>
        <div className="template-actions">
          <button 
            className="btn btn-primary"
            onClick={handleImportTasks}
            disabled={loading || selectedCategories.length === 0}
          >
            {loading ? (
              <span className="flex-center">
                <div className="spinner"></div>
                מייבא משימות...
              </span>
            ) : (
              'ייבא משימות נבחרות'
            )}
          </button>
          <button 
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
};

export default WeddingTemplate;
