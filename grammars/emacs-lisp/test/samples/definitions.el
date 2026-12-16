(defun square (x)
  "Return X squared."
  (* x x))

(defun no-doc (x) x)

(defmacro my-when (cond &rest body)
  "Run BODY when COND."
  (declare (indent 1))
  `(if ,cond (progn ,@body)))

(cl-defun keyword-args (&key (a 1) b)
  "Use keyword arguments."
  (list a b))

(defvar my-var nil
  "A variable.")

(defvar my-bare)

(defconst my-const 42 "A constant.")

(defcustom my-option t
  "An option."
  :type 'boolean
  :group 'my)

(defface my-face '((t :weight bold))
  "A face.")

(defgroup my nil "My group." :prefix "my-")

(define-minor-mode my-mode
  "A minor mode."
  :global t)

(define-derived-mode my-text-mode text-mode "MyText"
  "A major mode."
  (setq-local comment-start "# "))

(use-package magit
  :ensure t
  :bind ("C-x g" . magit-status))

(cl-defmethod my-generic ((x integer)) x)

(let ((a 1) (b 2))
  (cond ((> a b) 'more)
        ((< a b) 'less)
        (t 'same)))

(condition-case err
    (save-excursion (while (re-search-forward "x" nil t) (replace-match "y")))
  (error (message "%s" err)))
