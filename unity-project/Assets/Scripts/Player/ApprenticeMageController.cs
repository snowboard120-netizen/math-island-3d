using UnityEngine;

namespace MathIsland3D.Player
{
    [RequireComponent(typeof(CharacterController))]
    public class ApprenticeMageController : MonoBehaviour
    {
        [Header("Movement & Kid-Friendly Feel")]
        public float moveSpeed = 7.5f;
        public float jumpHeight = 2.4f;
        public float gravity = -20f;
        public bool underwaterGravity = false; // Enable in Chapter 4: Starlight Sunken Temple
        public float coyoteTime = 0.18f;
        public float jumpBufferTime = 0.15f;

        [Header("Fall Recovery (Zero Game Over)")]
        public float fallThresholdY = -4.0f;
        public ParticleSystem updraftVfx;

        [Header("Camera & Click-to-Move")]
        public Transform cameraTransform;
        public LayerMask groundLayer;

        private CharacterController cc;
        private Vector3 velocity;
        private float coyoteTimer;
        private float jumpBufferTimer;
        private Vector3 lastSafePosition;
        private Vector3? clickTarget;
        private Transform currentMovingPlatform;
        private Vector3 lastPlatformPos;

        private void Awake()
        {
            cc = GetComponent<CharacterController>();
            lastSafePosition = transform.position;
            if (cameraTransform == null && Camera.main != null)
                cameraTransform = Camera.main.transform;
        }

        private void Update()
        {
            if (Time.timeScale < 0.5f) return; // Paused / slowed cleanly during Bullet-Time UI

            HandleMovingPlatformCarry();
            HandleClickToMove();
            HandleMovementAndJump();
            HandleSafeUpdraftRecovery();
        }

        private void HandleMovingPlatformCarry()
        {
            if (currentMovingPlatform != null)
            {
                Vector3 delta = currentMovingPlatform.position - lastPlatformPos;
                cc.Move(delta);
                lastPlatformPos = currentMovingPlatform.position;
            }
        }

        private void HandleClickToMove()
        {
            if (Input.GetMouseButtonDown(0) && Camera.main != null)
            {
                Ray ray = Camera.main.ScreenPointToRay(Input.mousePosition);
                if (Physics.Raycast(ray, out RaycastHit hit, 120f, groundLayer))
                {
                    clickTarget = hit.point;
                }
            }
        }

        private void HandleMovementAndJump()
        {
            float h = Input.GetAxisRaw("Horizontal");
            float v = Input.GetAxisRaw("Vertical");
            Vector3 moveDir = Vector3.zero;

            if (Mathf.Abs(h) > 0.1f || Mathf.Abs(v) > 0.1f)
            {
                clickTarget = null;
                Vector3 fwd = cameraTransform ? Vector3.ProjectOnPlane(cameraTransform.forward, Vector3.up).normalized : Vector3.forward;
                Vector3 right = cameraTransform ? Vector3.ProjectOnPlane(cameraTransform.right, Vector3.up).normalized : Vector3.right;
                moveDir = (fwd * v + right * h).normalized;
            }
            else if (clickTarget.HasValue)
            {
                Vector3 toTarget = clickTarget.Value - transform.position;
                toTarget.y = 0f;
                if (toTarget.magnitude < 0.45f) clickTarget = null;
                else moveDir = toTarget.normalized;
            }

            if (moveDir.sqrMagnitude > 0.01f)
            {
                Quaternion targetRot = Quaternion.LookRotation(moveDir);
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRot, Time.deltaTime * 12f);
            }

            if (cc.isGrounded)
            {
                coyoteTimer = coyoteTime;
                if (velocity.y < 0) velocity.y = -2f;
                lastSafePosition = transform.position;
            }
            else
            {
                coyoteTimer -= Time.deltaTime;
            }

            if (Input.GetButtonDown("Jump")) jumpBufferTimer = jumpBufferTime;
            else jumpBufferTimer -= Time.deltaTime;

            float activeGravity = underwaterGravity ? gravity * 0.85f : gravity;
            if (jumpBufferTimer > 0f && coyoteTimer > 0f)
            {
                velocity.y = Mathf.Sqrt(jumpHeight * -2f * activeGravity);
                coyoteTimer = 0f;
                jumpBufferTimer = 0f;
            }

            velocity.y += activeGravity * Time.deltaTime;
            cc.Move((moveDir * moveSpeed + new Vector3(0, velocity.y, 0)) * Time.deltaTime);
        }

        private void HandleSafeUpdraftRecovery()
        {
            if (transform.position.y < fallThresholdY)
            {
                cc.enabled = false;
                transform.position = lastSafePosition + Vector3.up * 2.0f;
                velocity = new Vector3(0f, 2f, 0f);
                clickTarget = null;
                cc.enabled = true;
                if (updraftVfx != null) updraftVfx.Play();
            }
        }

        private void OnControllerColliderHit(ControllerColliderHit hit)
        {
            if (hit.collider.CompareTag("MovingPlatform"))
            {
                if (currentMovingPlatform != hit.transform)
                {
                    currentMovingPlatform = hit.transform;
                    lastPlatformPos = currentMovingPlatform.position;
                }
            }
            else if (cc.isGrounded)
            {
                currentMovingPlatform = null;
            }
        }
    }
}
