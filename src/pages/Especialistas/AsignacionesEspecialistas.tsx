import { useState, useEffect } from "react";
import ComponentCard from "../../components/common/ComponentCard";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "../../components/ui/table";
import Button from "../../components/ui/button/Button";
import Badge from "../../components/ui/badge/Badge";
import Input from "../../components/form/input/InputField";
import { especialistasService } from "../../services/especialistas";
import { pacientesService } from "../../services/pacientes";
import { asignacionesService } from "../../services/asignaciones";
import { toast } from "react-toastify";
import { Plus, Trash, Search } from "lucide-react";
import { PatientAssignmentModal } from "../../components/modals/PatientAssignmentModal";

export default function AsignacionesEspecialistas() {
  const [especialistas, setEspecialistas] = useState<any[]>([]);
  const [selectedEspecialista, setSelectedEspecialista] = useState<any | null>(null);
  const [asignaciones, setAsignaciones] = useState<any[]>([]);
  const [pacientesDisponibles, setPacientesDisponibles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showPatientModal, setShowPatientModal] = useState(false);

  useEffect(() => {
    fetchEspecialistas();
  }, []);

  useEffect(() => {
    if (selectedEspecialista) {
      fetchAsignaciones(selectedEspecialista.id);
    }
  }, [selectedEspecialista]);

  const fetchEspecialistas = async () => {
    try {
      const data = await especialistasService.listarActivos();
      setEspecialistas(data);
    } catch (error) {
      console.error("Error al cargar especialistas:", error);
    }
  };

  const fetchAsignaciones = async (id: number) => {
    try {
      const data = await asignacionesService.obtenerPorPasante(id); // Using pasante endpoint for assignments as discussed
      setAsignaciones(data);
    } catch (error) {
      console.error("Error al cargar asignaciones:", error);
      setAsignaciones([]);
    }
  };

  const fetchPacientes = async () => {
    try {
      // Fetch active patients only
      const response = await pacientesService.listar({ activo: true, size: 100 }); 
      console.log("Pacientes modal response:", response);
      if (response?.content && Array.isArray(response.content)) {
          setPacientesDisponibles(response.content);
      } else if (Array.isArray(response)) {
          setPacientesDisponibles(response);
      } else {
          setPacientesDisponibles([]);
      }
    } catch (error) {
      console.error("Error al cargar pacientes:", error);
      setPacientesDisponibles([]);
    }
  };

  const handleSelectEspecialista = (especialista: any) => {
    setSelectedEspecialista(especialista);
    setShowPatientModal(false); // Reset modal state
  };

  const handleOpenAssignModal = () => {
    if (!pacientesDisponibles.length) {
        fetchPacientes();
    }
    setShowPatientModal(true);
  };

  const handleAsignar = async (pacienteId: number) => {
    if (!selectedEspecialista) return;
    try {
      await asignacionesService.crear(pacienteId, selectedEspecialista.id);
      toast.success("Paciente asignado correctamente");
      fetchAsignaciones(selectedEspecialista.id);
      setShowPatientModal(false);
    } catch (error) {
      toast.error("Error al asignar paciente");
    }
  };

  const handleDesasignar = async (id: number) => {
    try {
      await asignacionesService.eliminar(id);
      toast.success("Asignación eliminada");
      if (selectedEspecialista) {
        fetchAsignaciones(selectedEspecialista.id);
      }
    } catch (error) {
      toast.error("Error al eliminar asignación");
    }
  };

  const filteredEspecialistas = especialistas.filter((e) =>
    e.nombresApellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.cedula.includes(searchTerm)
  );

  return (
    <>
      <PageMeta
        title="Asignaciones de Especialistas | Udipsai"
        description="Gestión de asignaciones de pacientes a especialistas"
      />
      <PageBreadcrumb pageTitle="Asignaciones" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Specialist List */}
        <div className="md:col-span-1 space-y-4">
            <ComponentCard title="Especialistas">
                 <div className="mb-4">
                    <Input 
                        placeholder="Buscar especialista..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full"
                    />
                 </div>
                 <div className="max-h-[600px] overflow-y-auto space-y-2">
                    {filteredEspecialistas.map((esp) => (
                        <div 
                            key={esp.id}
                            onClick={() => handleSelectEspecialista(esp)}
                            className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                                selectedEspecialista?.id === esp.id 
                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                                : "border-gray-200 hover:border-blue-300 dark:border-gray-700"
                            }`}
                        >
                            <h4 className="font-medium text-gray-800 dark:text-gray-200">{esp.nombresApellidos}</h4>
                            <p className="text-sm text-gray-500">{esp.cedula}</p>
                            <div className="mt-2 flex gap-2">
                                <Badge size="sm" color="success">{esp.especialidad?.nombre || "General"}</Badge>
                            </div>
                        </div>
                    ))}
                 </div>
            </ComponentCard>
        </div>

        {/* Right Column: Assignments Detail */}
        <div className="md:col-span-2">
            {selectedEspecialista ? (
                <ComponentCard title={`Asignaciones de ${selectedEspecialista.nombresApellidos}`}>
                    <div className="flex justify-between items-center mb-6">
                        <p className="text-gray-500 text-sm">Administra los pacientes asignados a este especialista.</p>
                        <Button onClick={handleOpenAssignModal} size="sm" startIcon={<Plus size={16}/>}>
                            Nueva Asignación
                        </Button>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableCell isHeader>Paciente</TableCell>
                                    <TableCell isHeader>Cédula</TableCell>
                                    <TableCell isHeader>Acciones</TableCell>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {asignaciones.length > 0 ? (
                                    asignaciones.map((asig: any) => (
                                        <TableRow key={asig.id}>
                                            <TableCell className="dark:text-gray-200">{asig.paciente?.nombresApellidos || "Desconocido"}</TableCell>
                                            <TableCell className="dark:text-gray-200">{asig.paciente?.cedula || "-"}</TableCell>
                                            <TableCell>
                                                <Button 
                                                    size="sm" 
                                                    variant="outline" 
                                                    className="hover:bg-red-50 text-red-600 border-red-200 dark:hover:bg-red-900/20"
                                                    onClick={() => handleDesasignar(asig.id)}
                                                >
                                                    <Trash size={14} />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                                            No hay pacientes asignados.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Modal for Selection */}
                    <PatientAssignmentModal 
                        isOpen={showPatientModal}
                        onClose={() => setShowPatientModal(false)}
                        pacientes={pacientesDisponibles}
                        onAssign={handleAsignar}
                    />

                </ComponentCard>
            ) : (
                <div className="h-full flex items-center justify-center p-12 bg-gray-50 rounded-xl border border-dashed border-gray-300 dark:bg-transparent dark:border-gray-700">
                    <div className="text-center">
                        <Search className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Selecciona un especialista</h3>
                        <p className="text-gray-500">Haz clic en un especialista de la lista para ver y gestionar sus asignaciones.</p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </> 
  );
}
