import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import Label from "../Label";
import Select from "../Select";
import Switch from "../switch/Switch";
import DatePicker from "../date-picker";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { especialistasService } from "../../../services/especialistas";
import { sedesService } from "../../../services";
import Button from "../../ui/button/Button";
import { toast } from "react-toastify";

export default function FormularioEspecialistas() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    cedula: "",
    nombresApellidos: "",
    fotoUrl: "",
    contrasenia: "",
    especialidadId: "",
    sedeId: "",
    activo: true,
    esPasante: false,
    fechaInicioPasantia: "",
    fechaFinPasantia: "",
    tutorId: "",
  });

  const [loading, setLoading] = useState(false);
  const [sedes, setSedes] = useState([{ id: "0", nombre: "" }]);
  const [tutores, setTutores] = useState<{ id: number; names: string }[]>([]);

  useEffect(() => {
    if (isEditing) {
      const fetchEspecialista = async () => {
        try {
          setLoading(true);
          const data = await especialistasService.obtenerPorId(id);

          setFormData({
            cedula: data.cedula,
            nombresApellidos: data.nombresApellidos,
            fotoUrl: data.fotoUrl,
            contrasenia: data.contrasenia,
            especialidadId: data.especialidad?.id || data.especialidadId || 0,
            sedeId: data.sede?.id || data.sedeId || 0,
            activo: data.activo,
            esPasante: data.esPasante || false,
            fechaInicioPasantia: data.fechaInicioPasantia || "",
            fechaFinPasantia: data.fechaFinPasantia || "",
            tutorId: data.tutor?.id || data.tutorId || "",
          });
        } catch (error) {
          console.error("Error al obtener especialista:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchEspecialista();
    }
    getSedes();
    getTutores();
  }, [id, isEditing]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (name: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleDateChange = (name: string, dates: Date[]) => {
    setFormData((prev) => ({ ...prev, [name]: dates[0].toISOString().split('T')[0] }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const payload = {
        cedula: formData.cedula,
        nombresApellidos: formData.nombresApellidos,
        contrasenia: formData.contrasenia,
        especialidadId: Number(formData.especialidadId),
        sedeId: Number(formData.sedeId),
        activo: formData.activo,
        esPasante: formData.esPasante,
        fechaInicioPasantia: formData.fechaInicioPasantia || null,
        fechaFinPasantia: formData.fechaFinPasantia || null,
        tutorId: formData.esPasante ? Number(formData.tutorId) : null,
      };
      if (isEditing) {
        await especialistasService.actualizar(id, payload);
      } else {
        await especialistasService.crear(payload);
      }
      navigate("/especialistas");
    } catch (error) {
      toast.error("Error al guardar especialista");
    } finally {
      setLoading(false);
    }
  };

  const getSedes = async () => {
    try {
      const data = await sedesService.listar();
      setSedes(data);
    } catch (error) {
      console.error("Error fetching sedes:", error);
    }
  };
  
  const getTutores = async () => {
    try {
      const data = await especialistasService.listarActivos();
      // Filter out current user if editing, or format data
      const formattedTutores = data.map((t: any) => ({
        id: t.id,
        names: t.nombresApellidos
      }));
      setTutores(formattedTutores);
    } catch (error) {
      console.error("Error fetching tutors:", error);
    }
  };

  const optionsSede = sedes.map((sede) => ({
    value: String(sede.id),
    label: sede.nombre,
  }));
  
  const optionsTutores = tutores.map((tutor) => ({
    value: String(tutor.id),
    label: tutor.names,
  }));

  const optionsEspecialidad = [
    { value: "1", label: "Coordinación" },
    { value: "2", label: "Secretaría" },
    { value: "3", label: "Psicología Educativa" },
    { value: "4", label: "Psicología Clínica" },
    { value: "5", label: "Terapia de Lenguaje y Fonoaudiología" },
    { value: "6", label: "Estimulación Temprana" },
    { value: "7", label: "Recuperación Pedagógica" },
    { value: "8", label: "Odontología" },
  ];

  if (loading && isEditing && !formData.cedula) {
    return <div>Cargando datos del especialista...</div>;
  }

  return (
    <div>
      <ComponentCard title="Datos personales del especialista">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div>
              <Label htmlFor="cedula">Cédula</Label>
              <Input
                id="cedula"
                type="text"
                placeholder="Ingrese el número de cédula/ruc"
                value={formData.cedula}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="nombresApellidos">Nombres y Apellidos</Label>
              <Input
                id="nombresApellidos"
                type="text"
                placeholder="Ingrese el nombre completo"
                value={formData.nombresApellidos}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      </ComponentCard>
      <br />
      <ComponentCard title="Datos de la especialidad">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div>
              <Label htmlFor="sedeId">Sede</Label>
              <Select
                options={optionsSede}
                placeholder="Seleccione una sede"
                onChange={(value) => handleSelectChange("sedeId", value)}
                className="dark:bg-dark-900"
                value={String(formData.sedeId || "")}
              />
            </div>
            <div>
              <Label htmlFor="especialidad">Especialidad</Label>
              <Select
                options={optionsEspecialidad}
                placeholder="Seleccione una especialidad"
                onChange={(value) =>
                  handleSelectChange("especialidadId", value)
                }
                className="dark:bg-dark-900"
                value={String(formData.especialidadId || "")}
              />
            </div>
          </div>
        </div>
      </ComponentCard>
      <br />
      <ComponentCard title="Pasantías">
        <div className="space-y-6">
          <div>
            <Switch
              label="¿Es Pasante?"
              defaultChecked={formData.esPasante}
              onChange={(checked) => handleSwitchChange("esPasante", checked)}
            />
          </div>
          
          {formData.esPasante && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div>
                <Label htmlFor="fechaInicioPasantia">Fecha Inicio Pasantía</Label>
                <DatePicker
                  id="fechaInicioPasantia"
                  placeholder="Seleccione fecha de inicio"
                  onChange={(dates) => handleDateChange("fechaInicioPasantia", dates)}
                  defaultDate={formData.fechaInicioPasantia}
                />
              </div>
              <div>
                <Label htmlFor="fechaFinPasantia">Fecha Fin Pasantía</Label>
                <DatePicker
                  id="fechaFinPasantia"
                  placeholder="Seleccione fecha de fin"
                  onChange={(dates) => handleDateChange("fechaFinPasantia", dates)}
                  defaultDate={formData.fechaFinPasantia}
                />
              </div>
              <div>
                <Label htmlFor="tutorId">Tutor Asignado</Label>
                <Select
                  options={optionsTutores}
                  placeholder="Seleccione un tutor"
                  onChange={(value) => handleSelectChange("tutorId", value)}
                  className="dark:bg-dark-900"
                  value={String(formData.tutorId || "")}
                />
              </div>
            </div>
          )}
        </div>
      </ComponentCard>
      <br />
      <ComponentCard title="Autenticación">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div>
              <Label htmlFor="contrasenia">Contraseña</Label>
              <Input
                id="contrasenia"
                type="password"
                placeholder="Ingrese la contraseña"
                value={formData.contrasenia}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      </ComponentCard>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate("/especialistas")}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? "Guardando..." : "Guardar Especialista"}
        </Button>
      </div>
    </div>
  );
}
