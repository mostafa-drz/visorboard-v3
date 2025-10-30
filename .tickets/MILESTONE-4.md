# MILESTONE-4: Complete Flow

**Status:** Not Started

**Depends On:** MILESTONE-3 (Complete)

---

## Goal

Complete the end-to-end user journey by enabling package selection, quotation request submission, and status tracking. Polish the experience for production readiness.

---

## What's Built

### Package Selection UI
- Checkboxes on package cards in chat (already built in M1/M3)
- Multi-select capability (select 1 or more packages)
- Visual feedback for selected state (border, background, checkmark)
- **Frontend state management** - selections stored in component state
- **Explicit submit button** appears when 1+ packages selected
- Submit button positioned prominently in chat
- No automatic Firestore sync until submission
- Package selections persist during conversation until submitted

### Contact Form Component
- Form appears in chat when submit button clicked
- Fields: Name, Email, Phone, Message (textarea)
- Form validation:
  - Email format validation
  - Required field validation
  - Phone number format (optional but validated if provided)
- Prefill name and email from user profile
- Cancel button to close form
- Submit button to send request

### Quotation Request Submission
- Save request to Firestore `quotation_requests` collection
- Include:
  - User ID
  - Selected service IDs
  - Contact information
  - Message/notes
  - Timestamp
  - Status: 'pending'
- Display confirmation message in chat after submission
- Clear package selections after submission
- AI acknowledges submission in conversation

### Request Status Tracking
- `getRequestStatus` tool queries Firestore
- Returns all user's requests with status
- AI presents status in friendly format
- User can ask: "What's the status of my requests?"
- Show: pending, quoted, completed states

### Conversation History Display
- Clean message rendering
- User vs AI message distinction
- Package cards render properly in history
- Tool call results display nicely
- Timestamps on messages (optional, subtle)

### Error Handling & Loading States
- Loading states during form submission
- Error handling if submission fails
- Network error recovery
- Graceful degradation

### Mobile Responsiveness
- Test and polish on mobile viewports
- Touch-friendly buttons and checkboxes
- Keyboard handling on mobile
- Form fits mobile screen
- Chat scrolling works smoothly

### Production Polish
- Clean UI transitions
- Smooth scrolling
- Focus management
- Accessibility (keyboard navigation)
- Console error-free
- Performance optimization

---

## Acceptance Criteria

### Package Selection
- [ ] Package cards show checkboxes clearly
- [ ] Clicking checkbox toggles selection state
- [ ] Multiple packages can be selected
- [ ] Visual feedback on selected packages (border/background change)
- [ ] Submit button appears when ≥1 package selected
- [ ] Submit button disabled when 0 packages selected

### Contact Form Display
- [ ] Clicking submit button shows contact form
- [ ] Form appears inline in chat or as modal (decide based on design)
- [ ] Name prefilled from user profile
- [ ] Email prefilled from user profile
- [ ] Phone field empty but functional
- [ ] Message textarea allows multi-line input
- [ ] Cancel button closes form without submitting

### Contact Form Validation
- [ ] Email validation: shows error for invalid format
- [ ] Required fields: name, email, message
- [ ] Phone validation: only if provided
- [ ] Submit button disabled if form invalid
- [ ] Error messages clear and helpful

### Quotation Request Submission
- [ ] Form submission creates Firestore document
- [ ] Document saved in `quotation_requests` collection
- [ ] Document includes all required fields
- [ ] Status set to 'pending'
- [ ] Timestamps recorded correctly
- [ ] Loading state shown during submission
- [ ] Success message appears after submission
- [ ] Package selections cleared after submission

### AI Integration with Submissions
- [ ] After submission, AI acknowledges in chat
- [ ] AI message confirms which services were requested
- [ ] AI offers to help with anything else
- [ ] Submission appears in conversation history

### Request Status Tracking
- [ ] User asks: "What's the status of my request?"
- [ ] AI calls `getRequestStatus` tool
- [ ] AI reports all user's requests with statuses
- [ ] If no requests: AI says "No requests yet"
- [ ] If requests exist: AI lists them with details

### Conversation History
- [ ] Messages display in correct order (oldest to newest)
- [ ] User messages aligned right, AI messages left (or design choice)
- [ ] Package cards render properly in history
- [ ] Tool call results visible and readable
- [ ] Long conversations scroll smoothly
- [ ] Auto-scroll to latest message

### Mobile Experience
- [ ] Layout responsive on mobile (375px width)
- [ ] Buttons and checkboxes tappable (44px touch target)
- [ ] Form fits screen without horizontal scroll
- [ ] Keyboard doesn't break layout
- [ ] Smooth scrolling on touch
- [ ] Chat input fixed at bottom

### Error Handling
- [ ] Network errors show user-friendly message
- [ ] Form submission errors handled gracefully
- [ ] Firestore write errors don't crash app
- [ ] Retry mechanism for failed submissions
- [ ] User can continue chatting after error

### Performance
- [ ] Page loads in <2 seconds
- [ ] Chat feels responsive (no lag)
- [ ] Streaming messages appear smoothly
- [ ] No console errors or warnings
- [ ] Images/icons optimized

### Accessibility
- [ ] Keyboard navigation works (Tab through elements)
- [ ] Focus visible on interactive elements
- [ ] Screen reader support (semantic HTML)
- [ ] Form labels properly associated
- [ ] Error messages announced

---

## Dependencies

### From V2 (Adapt if exists)
- Check V2 for contact form component
- Reuse validation patterns
- Copy form styling approach

### New Files to Create
- `src/components/packages/PackageSelector.tsx`
- `src/components/packages/ContactForm.tsx`
- `src/lib/firebase/quotation-requests.ts`
- `src/lib/validations/contact-form.ts`

### Updated Files
- `src/app/api/chat/route.ts` - Update getRequestStatus tool
- `src/lib/ai/tools.ts` - Finalize all 3 tools
- `src/components/chat/ChatInterface.tsx` - Integrate form

### External Dependencies
- Consider form validation library (optional):
  ```bash
  npm install zod react-hook-form @hookform/resolvers
  ```
  Or use plain validation

---

## Firestore Data Model

### Quotation Request: `quotation_requests/{requestId}`
```typescript
{
  id: string;
  user_id: string;
  user_email: string;

  // Selected services
  service_ids: string[];
  service_names: string[];  // Denormalized for easy display

  // Contact info
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  message: string;

  // Status tracking
  status: 'pending' | 'quoted' | 'completed';

  // Timestamps
  created_at: Timestamp;
  updated_at: Timestamp;

  // Optional: admin notes, quote details, etc.
  admin_notes?: string;
  quote_amount?: number;
}
```

### Updated Session: `users/{userId}/session`
Add field:
```typescript
{
  // ... existing fields ...
  quotation_request_ids: string[];  // Track user's requests
}
```

---

## Component Structure

### PackageSelector Component
```typescript
interface PackageSelectorProps {
  packages: Package[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onSubmit: () => void;
}
```

### ContactForm Component
```typescript
interface ContactFormProps {
  userProfile: { name: string; email: string };
  selectedPackages: Package[];
  onSubmit: (data: ContactFormData) => Promise<void>;
  onCancel: () => void;
}
```

---

## Testing Instructions

### Prerequisites
- Milestone 3 complete and tested
- User signed in
- AI conversation working
- Packages being recommended by AI

### Test Package Selection
1. **Get Recommendations:**
   - Ask AI: "I need help with my startup"
   - Wait for package recommendations

2. **Select Packages:**
   - Check first package
   - Verify: Checkbox shows checked state
   - Verify: Submit button appears
   - Check second package
   - Verify: Both show checked
   - Uncheck first package
   - Verify: Only second checked, button still visible
   - Uncheck all
   - Verify: Submit button disappears

3. **Visual Feedback:**
   - Selected packages should have visual distinction
   - Hover states work
   - Click targets are adequate size

### Test Contact Form
1. **Open Form:**
   - Select 2 packages
   - Click submit button
   - Verify: Contact form appears

2. **Form Prefill:**
   - Verify: Name field has user's name
   - Verify: Email field has user's email
   - Verify: Phone field empty
   - Verify: Message field empty

3. **Form Validation:**
   - Clear email field, try submit
   - Verify: Error message shown
   - Enter invalid email: "notanemail"
   - Verify: Format error shown
   - Clear message field, try submit
   - Verify: Required field error
   - Fill all fields correctly
   - Verify: Submit button enabled

4. **Form Submission:**
   - Fill form with valid data
   - Click submit
   - Verify: Loading state shown
   - Verify: Success message appears
   - Verify: Form closes
   - Verify: AI acknowledges submission
   - Verify: Package selections cleared

5. **Cancel Form:**
   - Select packages, open form
   - Click cancel
   - Verify: Form closes
   - Verify: Selections preserved

### Test Request Status
1. **Check Firestore:**
   - Open Firebase console
   - Find `quotation_requests` collection
   - Verify: Document created with correct data

2. **Ask AI for Status:**
   - In chat: "What's the status of my requests?"
   - Verify: AI calls getRequestStatus tool
   - Verify: AI lists the submitted request
   - Verify: Shows status as 'pending'
   - Verify: Shows which services were requested

3. **Multiple Requests:**
   - Submit another quotation request
   - Ask AI for status again
   - Verify: AI lists both requests

### Test Conversation History
1. **Long Conversation:**
   - Have conversation with 10+ messages
   - Include package recommendations
   - Include quotation submissions

2. **Verify Display:**
   - All messages visible
   - Scroll works smoothly
   - Auto-scrolls to latest
   - Package cards render correctly
   - Form submissions show in history

3. **Page Refresh:**
   - Refresh page
   - Verify: Full conversation history loads
   - Verify: Order preserved

### Test Mobile Experience
1. **Responsive Layout:**
   - Open DevTools, set to iPhone viewport (375px)
   - Verify: Chat layout adapts
   - Verify: Messages readable
   - Verify: Form fits screen

2. **Touch Interactions:**
   - Tap checkboxes
   - Verify: Easy to tap (not too small)
   - Tap submit button
   - Fill form on mobile
   - Verify: Keyboard doesn't break layout

3. **Scrolling:**
   - Scroll chat on mobile
   - Verify: Smooth touch scrolling
   - Verify: Input stays at bottom

### Test Error Handling
1. **Network Error:**
   - Disconnect internet
   - Try submitting form
   - Verify: Error message shown
   - Reconnect
   - Verify: Can retry

2. **Validation Errors:**
   - Submit form with invalid data
   - Verify: Clear error messages
   - Fix errors
   - Verify: Can submit successfully

### Test End-to-End Flow
1. **Fresh User Journey:**
   - Visit `/` (anonymous)
   - Complete mocked flow
   - Sign up
   - Complete onboarding
   - Ask AI for help
   - Get recommendations
   - Select packages
   - Submit quotation request
   - Ask for request status
   - Verify: Everything works seamlessly

---

## Production Checklist

### Code Quality
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Clean console logs (remove debug logs)
- [ ] Code follows project patterns
- [ ] Components properly typed

### Performance
- [ ] Lighthouse score >90
- [ ] Fast page load
- [ ] Smooth animations
- [ ] Optimized images
- [ ] No memory leaks

### Accessibility
- [ ] Keyboard navigation works
- [ ] Focus indicators visible
- [ ] Semantic HTML
- [ ] ARIA labels where needed
- [ ] Screen reader tested (optional)

### Security
- [ ] User input sanitized
- [ ] Firestore rules enforced
- [ ] No API keys exposed
- [ ] CSRF protection (cookies)
- [ ] SQL injection not applicable (NoSQL)

### Testing
- [ ] All acceptance criteria met
- [ ] Mobile tested thoroughly
- [ ] Error cases handled
- [ ] Edge cases considered
- [ ] Cross-browser tested (Chrome, Safari, Firefox)

---

## Notes

- **Form UX:** Consider inline form vs modal based on mobile experience
- **Validation:** Use existing patterns from V2 if available
- **Performance:** Monitor Firestore reads/writes, optimize queries
- **Analytics:** Consider adding event tracking (future)
- **Admin Dashboard:** Out of scope, but requests are ready for admin review

---

**Estimated Completion:** TBD

**Started:** TBD

**Completed:** TBD
