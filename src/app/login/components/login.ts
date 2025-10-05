"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getByName } from "@/app/service/userService";
import { createSession,destroySession } from "./session";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// LOGIN ACTION
export async function login(prevState: unknown, formData: FormData) {
    // Validate form data with Zod schema
  const result = loginSchema.safeParse(Object.fromEntries(formData));
    // If validation fails, return errors to the form
  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors };
  }

  const { username, password } = result.data;
  // if validation passes, call backend to authenticate user
  const response = await getByName({ username, password });


  if (!response.success) {
    return {
      errors: {
        username: [response.error],
        password: [response.error],
      },
    };
  }

  await createSession(response.data.id_user, response.data.username, response.data.service, response.data.is_admin);

  if(response.data.is_admin) {
    redirect("../adminDesk");
  }else{
    redirect("../userDesk");

  }

}

export async function logout() {
  await destroySession();
  redirect("/");
}



