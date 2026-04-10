import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'

const MySwal = withReactContent(Swal)

// Clases calcadas de shadcn/ui forzadas con ! para ganarle a SweetAlert
const shadcnCustomClass = {
  popup: '!bg-background !text-foreground !border !border-border !shadow-lg !rounded-xl',
  title: '!text-foreground font-semibold text-lg',
  htmlContainer: '!text-muted-foreground text-sm',
  confirmButton: '!bg-primary !text-primary-foreground hover:!bg-primary/90 inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 mx-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
  cancelButton: '!bg-background !text-foreground !border !border-input hover:!bg-accent hover:!text-accent-foreground inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 mx-2 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
  denyButton: '!bg-destructive !text-destructive-foreground hover:!bg-destructive/90 inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 py-2 mx-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
}

// Configuración base
const baseConfig = {
  buttonsStyling: false,       
  background: 'transparent',   
  color: 'inherit',            
  backdrop: 'rgba(0, 0, 0, 0.6)', 
  customClass: shadcnCustomClass,
  // 👇 EL FIX PARA SHADCN/RADIX UI: Fuerza a que los botones se puedan clickear
  didOpen: () => {
    const container = MySwal.getContainer()
    if (container) {
      container.style.pointerEvents = 'auto'
    }
  }
}

// ALERTA DE ÉXITO
export const showSuccessAlert = async (title: string, text: string) => {
  return await MySwal.fire({
    ...baseConfig,
    title,
    text,
    icon: 'success',
    confirmButtonText: 'Genial',
    timer: 3000,
    timerProgressBar: true,
  })
}

// ALERTA DE ERROR
export const showErrorAlert = async (title: string, text: string) => {
  return await MySwal.fire({
    ...baseConfig,
    title,
    text,
    icon: 'error',
    confirmButtonText: 'Entendido',
    customClass: {
      ...shadcnCustomClass,
      confirmButton: shadcnCustomClass.denyButton, 
    }
  })
}

// ALERTA DE CONFIRMACIÓN
export const showConfirmAlert = async (title: string, text: string) => {
  return await MySwal.fire({
    ...baseConfig,
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    reverseButtons: true, 
  })
}