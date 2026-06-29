import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { authService, institutionService } from '@/services/api'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/hooks/use-toast'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email'),
  matricNumber: z.string().regex(/^\d{2}\/\d{4}\/\d{3}$/, 'Use format XX/XXXX/XXX'),
  institutionId: z.string().min(1, 'Select your institution'),
  facultyId: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setSession } = useAuthStore()
  const [institutionId, setInstitutionId] = useState('')

  const { data: institutions = [] } = useQuery({
    queryKey: ['institutions'],
    queryFn: institutionService.getAll,
  })

  const { data: faculties = [] } = useQuery({
    queryKey: ['faculties', institutionId],
    queryFn: () => institutionService.getFaculties(institutionId),
    enabled: !!institutionId,
  })

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const verifyMutation = useMutation({
    mutationFn: ({ matricNumber, institutionId }: { matricNumber: string; institutionId: string }) =>
      authService.verifyMatric(matricNumber, institutionId),
    onSuccess: (data) => {
      if (data.valid) {
        toast({ title: 'Matric verified', description: data.message })
      } else {
        toast({ title: 'Verification failed', description: data.message, variant: 'destructive' })
      }
    },
  })

  const registerMutation = useMutation({
    mutationFn: (data: RegisterForm) =>
      authService.register({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        matricNumber: data.matricNumber,
        institutionId: data.institutionId,
        facultyId: data.facultyId,
      }),
    onSuccess: (data) => {
      setSession(data.user, data.token)
      toast({ title: 'Account created!', description: 'Welcome to CampusVote NG' })
      navigate('/dashboard')
    },
    onError: (error: Error) => {
      toast({ title: 'Registration failed', description: error.message, variant: 'destructive' })
    },
  })

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12 gradient-hero">
      <Card className="w-full max-w-lg glass-card">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create Account</CardTitle>
          <CardDescription>Register with your student credentials</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) => registerMutation.mutate(data))}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" {...register('fullName')} />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="matricNumber">Matric Number</Label>
              <div className="flex gap-2">
                <Input id="matricNumber" placeholder="20/1234/001" {...register('matricNumber')} />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const matric = (document.getElementById('matricNumber') as HTMLInputElement)?.value
                    if (matric && institutionId) {
                      verifyMutation.mutate({ matricNumber: matric, institutionId })
                    }
                  }}
                  disabled={!institutionId || verifyMutation.isPending}
                >
                  Verify
                </Button>
              </div>
              {errors.matricNumber && (
                <p className="text-sm text-destructive">{errors.matricNumber.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Institution</Label>
              <Select
                onValueChange={(value) => {
                  setInstitutionId(value)
                  setValue('institutionId', value)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select institution" />
                </SelectTrigger>
                <SelectContent>
                  {institutions.map((inst) => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {inst.shortName} — {inst.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.institutionId && (
                <p className="text-sm text-destructive">{errors.institutionId.message}</p>
              )}
            </div>

            {faculties.length > 0 && (
              <div className="space-y-2">
                <Label>Faculty (optional)</Label>
                <Select onValueChange={(value) => setValue('facultyId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select faculty" />
                  </SelectTrigger>
                  <SelectContent>
                    {faculties.map((fac) => (
                      <SelectItem key={fac.id} value={fac.id}>
                        {fac.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
