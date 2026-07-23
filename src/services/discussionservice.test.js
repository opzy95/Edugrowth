import test from 'node:test';
import assert from 'node:assert/strict';
import { flattenForumThreads } from './discussionservice.js';

test('flattenForumThreads turns nested forum payload into a flat thread list', () => {
  const payload = {
    course_id: '9',
    forum: [
      {
        lesson_id: 2,
        lesson_title: 'component of computer',
        threads: [
          {
            thread_id: 3,
            question: 'i dont seems to understand this part very well',
            asked_by: 'Tutor Two',
            asked_role: 'tutor',
            asked_badge: 'Tutor',
            created_at: '2026-07-20T09:15:37.000000Z',
            replies: [],
          },
        ],
      },
    ],
  };

  const threads = flattenForumThreads(payload.forum, payload.course_id);

  assert.equal(threads.length, 1);
  assert.equal(threads[0].id, 3);
  assert.equal(threads[0].title, 'i dont seems to understand this part very well');
  assert.equal(threads[0].subject, 'component of computer');
  assert.equal(threads[0].courseId, '9');
});
