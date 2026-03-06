// src/lib/alerts.ts
import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'

const MySwal = withReactContent(Swal)

// ALERTA DE ÉXITO
export const showSuccessAlert = async (title: string, text: string) => {
  return await MySwal.fire({
    title,
    text,
    icon: 'success',
    confirmButtonText: 'Genial',
    confirmButtonColor: '#18181b', // Color zinc-900
    timer: 3000,
    timerProgressBar: true,
    customClass: {
      popup: 'rounded-2xl',
    }
  })
}

// ALERTA DE ERROR
export const showErrorAlert = async (title: string, text: string) => {
  return await MySwal.fire({
    title,
    text,
    icon: 'error',
    confirmButtonText: 'Entendido',
    confirmButtonColor: '#ef4444', // Color destructive
    customClass: {
      popup: 'rounded-2xl',
    }
  })
}

// Opcional: Alerta de confirmación por si la necesitas en el futuro
export const showConfirmAlert = async (title: string, text: string) => {
  return await MySwal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#18181b',
    cancelButtonColor: '#ef4444',
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    customClass: {
      popup: 'rounded-2xl',
    }
  })
}