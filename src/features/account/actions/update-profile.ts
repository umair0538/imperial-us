"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import { AccountService } from "@/lib//services/account.service";

import { profileSchema } from "../validation/profile.schema";

export async function updateProfile(data: unknown) {

    const parsed =
        profileSchema.safeParse(data);

    if (!parsed.success) {

        return {
            success: false,
            errors: parsed.error.flatten(),
        };

    }

    const supabase =
        await createClient();

    const {
        data: {
            user,
        },
    } = await supabase.auth.getUser();

    if (!user) {

        return {
            success: false,
            message: "Unauthorized",
        };

    }

    const { data: updatedProfile, error: updateError } = await AccountService.updateProfile(
        user.id,
        parsed.data
    );

    if (updateError) {
        console.error("Unable to update profile:", updateError);
        return {
            success: false,
            message: "Unable to update your profile. Please try again.",
        };
    }

    if (!updatedProfile) {
        return {
            success: false,
            message: "Your profile could not be found. Please refresh and try again.",
        };
    }

    revalidatePath("/account");

    revalidatePath("/account/profile");

    return {
        success: true,
        message: "Profile updated successfully.",
    };

}