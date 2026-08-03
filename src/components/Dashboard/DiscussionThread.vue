<template>
  <div class="dt-overlay" @click.self="$emit('close')">
    <div class="dt-modal">

      <!-- ── HEADER ── -->
      <div class="dt-header">
        <div class="dt-header-left">
          <button class="dt-back-btn" @click="$emit('close')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <div class="dt-header-info">
            <div class="dt-header-tags">
              <span class="dt-subject-tag" :class="subjectColorClass">{{ thread.subject }}</span>
              <span v-if="thread.badge && thread.badge !== 'New Activity'" :class="['dt-status-badge', statusClass]">{{ thread.badge }}</span>
            </div>
            <h2 class="dt-title">{{ thread.title }}</h2>
            <div class="dt-meta-row">
                <template v-if="thread.avatar && !thread._avatarBroken">
                  <img :src="thread.avatar" :alt="thread.author" class="dt-author-avatar" @error="handleOpAvatarError"/>
                </template>
                <div v-else class="dt-author-avatar dt-avatar-fallback">
                  {{ thread.author ? thread.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '??' }}
                </div>
              <span class="dt-author-name">{{ thread.author }}</span>
              <span class="dt-dot">·</span>
              <span class="dt-time">{{ thread.time }}</span>
              <span class="dt-dot">·</span>
              <span class="dt-comment-count">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                {{ allComments.length }} {{ allComments.length === 1 ? 'reply' : 'replies' }}
              </span>
            </div>
          </div>
        </div>
        <div class="dt-header-actions">
          <button class="dt-close-btn" @click="$emit('close')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- ── BODY ── -->
      <div class="dt-body">

        <!-- LEFT: original post + comments -->
        <div class="dt-thread-col">

          <!-- Original post -->
          <div class="dt-original-post">
            <div class="dt-op-avatar-col">
              <template v-if="thread.avatar && !thread._avatarBroken">
                <img :src="thread.avatar" :alt="thread.author" class="dt-op-avatar" @error="handleOpAvatarError"/>
              </template>
              <div v-else class="dt-op-avatar dt-avatar-fallback">
                {{ thread.author ? thread.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '??' }}
              </div>
              <div class="dt-op-line"></div>
            </div>
            <div class="dt-op-content">
              <div class="dt-op-name-row">
                <strong class="dt-op-name">{{ thread.author }}</strong>
                <span class="dt-op-role-badge">{{ displayRoleFor(thread) === 'tutor' ? 'Tutor' : 'Student' }}</span>
                <span class="dt-op-time">{{ thread.time }}</span>
              </div>
              <p class="dt-op-text">{{ thread.body || thread.preview }}</p>
              <div class="dt-op-reactions" v-if="postLikes > 0">
                <button class="dt-reaction-btn" @click="likePost">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/>
                    <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
                  </svg>
                  Helpful ({{ postLikes }})
                </button>
              </div>
            </div>
          </div>

          <!-- Comments -->
          <div class="dt-comments-section">
            <div class="dt-comments-hdr">
              <h3>Replies <span class="dt-reply-count">{{ allComments.length }}</span></h3>
              <div class="dt-sort-row">
                <button class="dt-sort-btn" :class="{ active: sortOrder === 'oldest' }" @click="sortOrder = 'oldest'">Oldest</button>
                <button class="dt-sort-btn" :class="{ active: sortOrder === 'newest' }" @click="sortOrder = 'newest'">Newest</button>
              </div>
            </div>

            <!-- Empty state -->
            <div class="dt-no-comments" v-if="allComments.length === 0">
              <div class="dt-no-comments-icon">💬</div>
              <p>No replies yet. Be the first to respond!</p>
            </div>

            <!-- Comment list -->
            <div class="dt-comment-list">
              <div
                v-for="comment in sortedComments"
                :key="comment.id"
                class="dt-comment"
                :class="{ 'dt-comment-tutor': displayRoleFor(comment) === 'tutor', 'dt-comment-pinned': comment.pinned }"
              >
                <!-- Pin badge -->
                <div v-if="comment.pinned" class="dt-pinned-label">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  Pinned by tutor
                </div>

                <div class="dt-comment-inner">
                  <div class="dt-comment-avatar-col">
                    <template v-if="comment.avatar && !comment._avatarBroken">
                      <img :src="comment.avatar" :alt="comment.author" class="dt-comment-avatar" @error="handleCommentAvatarError(comment)" />
                    </template>
                    <div v-else class="dt-comment-avatar" :class="displayRoleFor(comment)">
                      {{ comment.initials }}
                    </div>
                    <div class="dt-comment-thread-line" v-if="comment.replies && comment.replies.length"></div>
                  </div>

                  <div class="dt-comment-content">
                    <div class="dt-comment-name-row">
                      <strong class="dt-comment-name">{{ comment.author }}</strong>
                      <span class="dt-comment-role-badge" :class="displayRoleFor(comment)">
                        {{ displayRoleFor(comment) === 'tutor' ? 'Tutor' : 'Student' }}
                      </span>
                      <span class="dt-comment-time">{{ comment.time }}</span>
                      <div class="dt-comment-actions" v-if="isTutor">
                        <button class="dt-pin-btn" @click="togglePin(comment)" :title="comment.pinned ? 'Unpin' : 'Pin response'">
                          {{ comment.pinned ? '📌' : '📍' }}
                        </button>
                      </div>
                    </div>
                    <p class="dt-comment-text">{{ comment.text }}</p>

                    <div class="dt-comment-footer">
                      <button class="dt-like-btn" @click="likeComment(comment)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/>
                          <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
                        </svg>
                        {{ comment.likes }}
                      </button>
                      <button class="dt-reply-to-btn" @click="setReplyTo(comment)">↩ Reply</button>
                    </div>

                    <!-- Nested replies -->
                    <div class="dt-nested-replies" v-if="comment.replies && comment.replies.length">
                      <div v-for="reply in comment.replies" :key="reply.id" class="dt-nested-reply">
                        <template v-if="reply.avatar && !reply._avatarBroken">
                          <img :src="reply.avatar" :alt="reply.author" class="dt-comment-avatar sm" @error="handleCommentAvatarError(reply)" />
                        </template>
                        <div v-else class="dt-comment-avatar sm" :class="displayRoleFor(reply)">{{ reply.initials }}</div>
                        <div class="dt-nested-reply-content">
                          <div class="dt-comment-name-row">
                            <strong class="dt-comment-name">{{ reply.author }}</strong>
                            <span class="dt-comment-role-badge" :class="displayRoleFor(reply)">{{ displayRoleFor(reply) === 'tutor' ? 'Tutor' : 'Student' }}</span>
                            <span class="dt-comment-time">{{ reply.time }}</span>
                          </div>
                          <p class="dt-comment-text">{{ reply.text }}</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT sidebar -->
        <aside class="dt-sidebar">
          <div class="dt-sidebar-card">
            <h4 class="dt-sidebar-title">Thread Info</h4>
            <div class="dt-info-row">
              <span class="dt-info-label">Subject</span>
              <span class="dt-info-val">{{ thread.subject }}</span>
            </div>
            <div class="dt-info-row" v-if="thread.badge && thread.badge !== 'New Activity'">
              <span class="dt-info-label">Status</span>
              <span :class="['dt-info-val', statusClass]">{{ thread.badge }}</span>
            </div>
            <div class="dt-info-row">
              <span class="dt-info-label">Replies</span>
              <span class="dt-info-val">{{ allComments.length }}</span>
            </div>
            <div class="dt-info-row">
              <span class="dt-info-label">Posted</span>
              <span class="dt-info-val">{{ thread.time }}</span>
            </div>
          </div>

          <div class="dt-sidebar-card">
            <h4 class="dt-sidebar-title">Participants</h4>
            <div class="dt-participants">
              <div class="dt-participant" v-for="p in participants" :key="p.name">
                <div class="dt-participant-av" :class="p.role">{{ p.initials }}</div>
                <div>
                  <div class="dt-participant-name">{{ p.name }}</div>
                  <div class="dt-participant-role">{{ p.role === 'tutor' ? 'Tutor' : 'Student' }}</div>
                </div>
              </div>
            </div>
          </div>
        </aside>

      </div><!-- /body -->

      <!-- ── REPLY BOX ── -->
      <div class="dt-reply-box">
        <div v-if="replyingTo" class="dt-replying-to">
          <template v-if="replyingTo.avatar && !replyingTo._avatarBroken">
            <img :src="replyingTo.avatar" :alt="replyingTo.author" class="dt-replying-to-avatar" @error="handleCommentAvatarError(replyingTo)" />
          </template>
          <div v-else class="dt-replying-to-avatar dt-avatar-fallback">
            {{ replyingTo.author ? replyingTo.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '??' }}
          </div>
          <span>↩ Replying to <strong>{{ replyingTo.author }}</strong></span>
          <button class="dt-cancel-reply" @click="replyingTo = null">✕</button>
        </div>
        <div class="dt-reply-inner">
          <div class="dt-reply-avatar" :class="currentUserRole">{{ currentUser.initials }}</div>
          <div class="dt-reply-editor">
            <textarea
              class="dt-reply-textarea"
              v-model="newComment"
              :placeholder="replyingTo ? `Reply to ${replyingTo.author}…` : 'Write a reply…'"
              rows="3"
              @keydown.ctrl.enter="postComment"
              @keydown.meta.enter="postComment"
            ></textarea>
            <div class="dt-reply-footer">
              <span class="dt-reply-hint">Ctrl + Enter to post</span>
              <div class="dt-reply-actions">
                <button class="dt-btn-cancel-reply" @click="newComment = ''; replyingTo = null">Cancel</button>
                <button class="dt-btn-post" :disabled="!newComment.trim()" @click="postComment">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                  Post Reply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div><!-- /modal -->
  </div><!-- /overlay -->
</template>

<script>
import { addMessageToThread, pinMessage, unpinMessage, updateDiscussionThread } from '../../services/discussionservice.js'

export default {
  name: 'DiscussionThread',
  emits: ['close', 'thread-updated'],

  props: {
    thread:      { type: Object,  required: true },
    currentUser: { type: Object,  default: () => ({ name: 'You', initials: 'YO', role: 'student' }) },
    isTutor:     { type: Boolean, default: false },
  },

  data() {
    return {
      newComment:  '',
      replyingTo:  null,
      sortOrder:   'oldest',
      postLikes:   0,
      isPosting:   false,
      comments: [],
      avatarBroken: false,
      _nextId: 10,
    }
  },

  watch: {
    thread: {
      immediate: true,
      handler(newThread) {
        this.avatarBroken = false
        if (newThread) {
          newThread._avatarBroken = false
        }
        this.postLikes = Number(newThread?.likes || newThread?.like_count || 0)

        // Load messages from thread when it changes
        if (newThread && newThread.messages) {
          this.comments = newThread.messages.map(msg => {
            const initials = msg.author ? msg.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '??'
            const role = this.displayRoleFor(msg)
            const created_at = msg.created_at || msg.createdAt || null
            return { ...msg, expanded: false, initials, role, created_at, _avatarBroken: false }
          })
          console.log('[DiscussionThread] Loaded', this.comments.length, 'messages')
        } else {
          this.comments = []
        }
      },
    },
  },

  computed: {
    allComments() {
      return this.comments
    },
    sortedComments() {
      const c = [...this.comments]
      // Pinned always first
      c.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1
        if (!a.pinned && b.pinned) return 1
        if (this.sortOrder === 'newest') return b.id - a.id
        return a.id - b.id
      })
      return c
    },
    participants() {
      const seen = new Set()
      const list = []
      const threadRole = this.displayRoleFor(this.thread)
      list.push({ name: this.thread.author, initials: this.thread.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase(), role: threadRole })
      seen.add(this.thread.author)
      this.comments.forEach(c => {
        if (!seen.has(c.author)) {
          seen.add(c.author)
          list.push({ name: c.author, initials: c.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase(), role: this.displayRoleFor(c) })
        }
      })
      return list.slice(0, 6)
    },
    subjectColorClass() {
      const map = { MATHEMATICS: 'tag-math', PHYSICS: 'tag-physics', CHEMISTRY: 'tag-chem', BIOLOGY: 'tag-bio', ENGLISH: 'tag-eng', 'ENGLISH LITERATURE': 'tag-eng' }
      return map[this.thread.subject] || 'tag-default'
    },
    statusClass() {
      if (this.thread.badge === '✓ Resolved') return 'badge-resolved'
      if (this.thread.badge === 'Needs Attention') return 'badge-alert'
      return 'badge-new'
    },
    currentUserRole() {
      return this.isTutor ? 'tutor' : 'student'
    },
  },

  methods: {
    handleOpAvatarError() {
      this.avatarBroken = true
      // also flag thread so parent displays initials consistently
      try { this.thread._avatarBroken = true } catch (e) {}
    },

    handleCommentAvatarError(comment) {
      try {
        comment.avatar = ''
        comment._avatarBroken = true
      } catch (e) {
        console.warn('[DiscussionThread] Failed to set comment avatar fallback', e)
      }
    },

    displayRoleFor(msg) {
      const rawRole = msg?.role || msg?.author_role || msg?.user_role || msg?.user_type || msg?.type || msg?.account_type || '';
      const roleText = String(rawRole).trim().toLowerCase();

      if (msg?.is_tutor || msg?.isTutor || msg?.user?.is_tutor || msg?.user?.isTutor) {
        return 'tutor'
      }
      if (['tutor', 'teacher', 'instructor', 'lecturer', 'staff', 'admin', 'moderator'].includes(roleText)) {
        return 'tutor'
      }
      if (['student', 'learner', 'member', 'user', 'participant'].includes(roleText)) {
        return 'student'
      }

      return 'student'
    },
    async postComment() {
      if (!this.newComment.trim()) return

      this.isPosting = true
      try {
        console.log('[DiscussionThread] Posting comment to thread', this.thread.id)
        
        // Save to backend
        const result = await addMessageToThread(
          this.thread.id,
          this.newComment.trim(),
          this.replyingTo?.id || null
        )

        if (result.success) {
          console.log('[DiscussionThread] ✓ Message saved')
          
          const comment = {
            id:       this._nextId++,
            author:   this.currentUser.name,
            initials: this.currentUser.initials,
            role:     this.isTutor ? 'tutor' : 'student',
            text:     this.newComment.trim(),
            time:     'just now',
            likes:    0,
            pinned:   false,
            replies:  [],
          }

          if (this.replyingTo) {
            // Nest under parent comment
            const parent = this.comments.find(c => c.id === this.replyingTo.id)
            if (parent) {
              if (!parent.replies) parent.replies = []
              parent.replies.push({ ...comment })
            } else {
              this.comments.push(comment)
            }
            this.replyingTo = null
          } else {
            this.comments.push(comment)
          }

          this.newComment = ''

          // Emit updated comment count back to parent
          this.$emit('thread-updated', { id: this.thread.id, comments: this.allComments.length })
        } else {
          console.error('[DiscussionThread] Error posting comment:', result.error)
          alert(`Error posting message: ${result.error}`)
        }
      } catch (error) {
        console.error('[DiscussionThread] Error posting comment:', error)
        alert(`Error posting message: ${error?.message || 'Unknown error'}`)
      } finally {
        this.isPosting = false
      }
    },

    setReplyTo(comment) {
      this.replyingTo = comment
      this.$nextTick(() => {
        const ta = this.$el.querySelector('.dt-reply-textarea')
        if (ta) ta.focus()
      })
    },

    async likeComment(comment) { 
      comment.likes++
      // Save like to backend (optional)
      try {
        if (comment.id) {
          await likeMessage(comment.id)
        }
      } catch (error) {
        console.warn('[DiscussionThread] Error saving like:', error)
      }
    },

    likePost() { this.postLikes++ },

    async togglePin(comment) {
      comment.pinned = !comment.pinned
      
      // Save pin state to backend
      try {
        if (comment.pinned) {
          const result = await pinMessage(comment.id)
          if (!result.success) {
            console.warn('[DiscussionThread] Error pinning message:', result.error)
            comment.pinned = false
          }
        } else {
          const result = await unpinMessage(comment.id)
          if (!result.success) {
            console.warn('[DiscussionThread] Error unpinning message:', result.error)
            comment.pinned = true
          }
        }
      } catch (error) {
        console.error('[DiscussionThread] Error toggling pin:', error)
        comment.pinned = !comment.pinned
      }
    },

    async toggleResolve() {
      const updated = { ...this.thread }
      if (updated.badge === '✓ Resolved') {
        updated.badge      = 'New Activity'
        updated.badgeClass = 'badge-new'
      } else {
        updated.badge      = '✓ Resolved'
        updated.badgeClass = 'badge-resolved'
        updated.borderColor = 'border-none'
      }
      
      // Save to backend
      try {
        console.log('[DiscussionThread] Updating thread status')
        const result = await updateDiscussionThread(updated.id, updated)
        if (result.success) {
          console.log('[DiscussionThread] ✓ Thread status updated')
          this.$emit('thread-updated', updated)
        } else {
          console.error('[DiscussionThread] Error updating thread:', result.error)
          alert(`Error updating thread: ${result.error}`)
        }
      } catch (error) {
        console.error('[DiscussionThread] Error updating thread:', error)
        alert(`Error updating thread: ${error?.message || 'Unknown error'}`)
      }
    },
  },
}
</script>

<style src="./DiscussionThread.css" scoped></style>
