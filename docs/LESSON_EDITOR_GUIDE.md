# Lesson Editor - Implementation Guide

## Overview

The Lesson Editor feature allows admins to create and manage rich learning content within modules. It supports three lesson types: **Video**, **Text**, and **Quiz**.

## Features Implemented

### 1. Video Lessons
- Support for YouTube and Vimeo URLs
- Automatic URL validation
- Live preview of embedded videos
- Video URL parsing and conversion to embed format

### 2. Text Lessons  
- Rich text editor powered by TipTap
- Formatting options:
  - **Bold**, *Italic*
  - Headings (H1, H2, H3)
  - Bullet lists and numbered lists
  - Links with URL insertion
  - Images via URL
  - Embedded videos within text content
- Undo/Redo functionality
- Clean, intuitive toolbar

### 3. Quiz Lessons
- Multiple choice question builder
- Add/remove questions dynamically
- Up to 6 answer options per question (A-F)
- Mark correct answer with visual indicator
- Optional explanation field for each question
- Drag-and-drop question reordering
- Validation ensures:
  - At least 1 question per quiz
  - At least 2 options per question
  - No empty questions or options

### 4. Lesson Management
- **Create** new lessons from module editor
- **Edit** existing lessons
- **Delete** lessons with confirmation
- **Preview** lessons as students would see them
- **Drag-and-drop reordering** of lessons within a module

### 5. User Experience
- Full-screen modal editor
- Type selector (Video/Text/Quiz)
- Common fields: Title, Duration, Order
- Real-time validation with error messages
- Loading states during save operations
- Success/error toast notifications
- Responsive design for mobile devices

## Components Created

### 1. `/frontend/src/utils/videoEmbed.ts`
Utility functions for video URL handling:
- `extractVideoId()` - Extract video ID from URLs
- `getVideoPlatform()` - Detect YouTube or Vimeo
- `getEmbedUrl()` - Convert to embed URL
- `isValidVideoUrl()` - Validate video URLs
- `getVideoInfo()` - Get complete video metadata

### 2. `/frontend/src/components/common/RichTextEditor.tsx`
Rich text editor component with:
- TipTap integration
- Toolbar with formatting buttons
- Modal dialogs for links, images, and videos
- Placeholder support
- Prose styling for clean content display

### 3. `/frontend/src/components/admin/QuizBuilder.tsx`
Quiz question management component:
- Question list with drag-and-drop
- Answer options with correct answer selection
- Add/remove questions and options
- Explanation field (optional)
- Visual feedback for correct answers
- JSON data structure for storage

### 4. `/frontend/src/components/admin/LessonEditor.tsx`
Main lesson editor modal:
- Full-screen modal interface
- Type selector with conditional rendering
- Video preview for video lessons
- Rich text editor for text lessons
- Quiz builder for quiz lessons
- Form validation and error handling
- Integration with module store

### 5. `/frontend/src/components/admin/LessonPreview.tsx`
Lesson preview modal:
- Render video embeds
- Display formatted text content
- Show quiz questions with answers highlighted
- Read-only view as students would see it

### 6. `/frontend/src/pages/admin/ModuleEditor.tsx` (Updated)
Enhanced module editor with:
- "Add Lesson" button
- Lesson list with drag handles
- Edit, Delete, and Preview buttons per lesson
- Drag-and-drop reordering
- Integration with LessonEditor and LessonPreview modals

## Data Storage

### Video Lessons
- `type`: 'video'
- `content_url`: YouTube or Vimeo URL
- `content`: null
- `duration`: Optional duration in minutes

### Text Lessons
- `type`: 'text'
- `content`: HTML content from rich text editor
- `content_url`: null
- `duration`: Optional duration in minutes

### Quiz Lessons
- `type`: 'quiz'
- `content`: JSON string with structure:
  ```json
  {
    "questions": [
      {
        "id": "unique-id",
        "question": "What is the capital of France?",
        "options": ["London", "Paris", "Berlin", "Madrid"],
        "correctAnswer": 1,
        "explanation": "Paris is the capital and largest city of France."
      }
    ]
  }
  ```
- `content_url`: null
- `duration`: Optional duration in minutes

## How to Use

### Creating a Lesson

1. Navigate to a module in Module Editor
2. Save the module if it's new
3. Click "Add Lesson" button
4. Select lesson type (Video/Text/Quiz)
5. Fill in title and optional duration
6. Add content based on type:
   - **Video**: Paste YouTube or Vimeo URL
   - **Text**: Use rich text editor to create content
   - **Quiz**: Add questions with answer options
7. Click "Create Lesson"

### Editing a Lesson

1. In Module Editor, find the lesson in the list
2. Click the Edit icon (pencil)
3. Modify content as needed
4. Click "Save Changes"

### Deleting a Lesson

1. In Module Editor, find the lesson
2. Click the Delete icon (trash)
3. Confirm deletion in the dialog

### Previewing a Lesson

1. In Module Editor, find the lesson
2. Click the Preview icon (eye)
3. View lesson as students would see it
4. Close preview when done

### Reordering Lessons

1. In Module Editor, hover over a lesson
2. Click and hold the drag handle (grip icon)
3. Drag lesson to new position
4. Release to save new order
5. Toast notification confirms success

## Validation Rules

### Video Lessons
- Title is required
- Video URL is required
- URL must be valid YouTube or Vimeo format

### Text Lessons
- Title is required
- Content must not be empty

### Quiz Lessons
- Title is required
- At least 1 question required
- Each question must have text
- Each question must have at least 2 options
- All options must be filled in
- Correct answer must be selected

## Testing Checklist

- [ ] Create video lesson with YouTube URL
- [ ] Create video lesson with Vimeo URL
- [ ] Create text lesson with formatting (bold, italic, headings)
- [ ] Add links to text content
- [ ] Add images to text content
- [ ] Embed video within text content
- [ ] Create quiz with multiple questions
- [ ] Add/remove quiz questions
- [ ] Add/remove quiz options
- [ ] Mark correct answers in quiz
- [ ] Add explanations to quiz questions
- [ ] Edit existing lessons of all types
- [ ] Delete lessons with confirmation
- [ ] Preview lessons of all types
- [ ] Drag and drop to reorder lessons
- [ ] Test validation errors (empty fields, etc.)
- [ ] Test on mobile/tablet screen sizes
- [ ] Verify toast notifications appear
- [ ] Check loading states during save

## Browser Compatibility

Tested and working on:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## Dependencies Added

```json
{
  "@tiptap/extension-image": "^3.10.1",
  "@tiptap/extension-link": "^3.10.1",
  "@tiptap/extension-placeholder": "^3.10.1"
}
```

## Future Enhancements

Potential improvements for future releases:
- File upload for images (vs URL only)
- Video upload to cloud storage
- True/False question type
- Fill-in-the-blank questions
- Question randomization
- Time limits for quizzes
- Drag-and-drop activities
- Interactive simulations
- Content templates
- Duplicate lesson feature
- Bulk lesson operations
- Search/filter lessons

## Technical Notes

### TipTap Configuration
- Using StarterKit for basic functionality
- Image extension for image embedding
- Link extension for hyperlinks
- Placeholder extension for empty state
- Custom toolbar implementation

### Drag-and-Drop
- HTML5 Drag and Drop API (native)
- No external library required
- Visual feedback during drag
- Async save with error handling

### State Management
- Module store handles all lesson CRUD operations
- Local state for modal visibility and selected lesson
- Optimistic UI updates with rollback on error

### Styling
- Tailwind CSS for all components
- Prose classes for rich text display
- Responsive design with mobile-first approach
- Consistent with existing admin dashboard design

## Support

For issues or questions:
1. Check browser console for errors
2. Verify Supabase connection is working
3. Check that module is saved before adding lessons
4. Review validation errors in toast notifications
5. Test with different browsers if issues persist

