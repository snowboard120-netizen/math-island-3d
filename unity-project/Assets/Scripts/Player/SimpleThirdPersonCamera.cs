using UnityEngine;

namespace MathIsland3D.Player
{
    /// <summary>
    /// Smooth Nintendo-style third-person follow camera with optional mouse drag orbit.
    /// Automatically zooms in slightly during Bullet-Time combat.
    /// </summary>
    public class SimpleThirdPersonCamera : MonoBehaviour
    {
        public Transform target;
        public float distance = 11.5f;
        public float combatDistance = 8.2f;
        public float pitch = 26f;
        public float yaw = 0f;
        public float smoothSpeed = 8f;

        private float currentDist;

        private void Start()
        {
            currentDist = distance;
        }

        private void LateUpdate()
        {
            if (target == null) return;

            if (Input.GetMouseButton(1))
            {
                yaw += Input.GetAxis("Mouse X") * 3.5f;
                pitch = Mathf.Clamp(pitch - Input.GetAxis("Mouse Y") * 2.5f, 12f, 55f);
            }

            float targetDist = (Time.timeScale < 0.5f) ? combatDistance : distance;
            currentDist = Mathf.Lerp(currentDist, targetDist, Time.unscaledDeltaTime * 5f);

            Quaternion rot = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 desiredPos = target.position + Vector3.up * 1.6f - (rot * Vector3.forward * currentDist);
            transform.position = Vector3.Lerp(transform.position, desiredPos, Time.unscaledDeltaTime * smoothSpeed);
            transform.LookAt(target.position + Vector3.up * 1.4f);
        }
    }
}
