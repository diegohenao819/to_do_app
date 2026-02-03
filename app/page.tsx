import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();

  // 1. Protección de ruta: Verificar si el usuario existe
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Si no hay usuario, mandarlo al login
  if (!user) {
    redirect("/login");
  }

  // 2. Traer las tareas de la base de datos
  const { data: todos } = await supabase
    .from("todos")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 py-10 dark:bg-gray-900 px-4">
      <div className="w-full max-w-xl space-y-8">
        
        {/* Cabecera con Info del Usuario */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mis Tareas</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Hola, {user.email}
            </p>
          </div>
          
          {/* Botón de Cerrar Sesión (Server Action Inline) */}
          <form
            action={async () => {
              "use server";
              const supabase = await createClient();
              await supabase.auth.signOut();
              redirect("/login");
            }}
          >
            <button className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-500">
              Salir
            </button>
          </form>
        </div>

        {/* Lista de Tareas */}
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          {!todos || todos.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No tienes tareas pendientes. ¡Agrega una!
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {todos.map((todo) => (
                <li key={todo.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    {/* Checkbox visual (todavía no funcional) */}
                    <div className={`h-5 w-5 rounded border ${todo.is_complete ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-500'}`} />
                    
                    <span className={todo.is_complete ? "text-gray-400 line-through" : "text-gray-900 dark:text-white"}>
                      {todo.title}
                    </span>
                  </div>
                  
                  <span className="text-xs text-gray-400">
                    {new Date(todo.created_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}