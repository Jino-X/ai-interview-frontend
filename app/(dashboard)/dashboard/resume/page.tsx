'use client';
import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { resumeAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileText, Upload, CheckCircle, Brain, Loader2, RefreshCw, Briefcase, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResumePage() {
  const { user, updateUser } = useAuthStore();
  const [uploading, setUploading] = useState(false);
  const [parsedData, setParsedData] = useState<any>(null);

  useEffect(() => {
    if (user?.resumeParsed?.skills?.length) {
      setParsedData(user.resumeParsed);
    }
  }, [user]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const { data } = await resumeAPI.upload(formData);
      setParsedData(data.parsedData);
      updateUser({ resumeUrl: data.user.resumeUrl, skills: data.user.skills, resumeParsed: data.user.resumeParsed });
      toast.success('Resume uploaded and parsed successfully!');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Resume Parser</h2>
        <p className="text-muted-foreground text-sm">Upload your resume and let AI extract your skills automatically</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" /> Upload Resume
          </CardTitle>
          <CardDescription>Supports PDF, DOC, DOCX (max 10MB)</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30'
            } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
                <p className="font-medium">Uploading and parsing with AI...</p>
                <p className="text-sm text-muted-foreground">This may take a moment</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <FileText className="h-10 w-10 text-muted-foreground" />
                <div>
                  <p className="font-medium">{isDragActive ? 'Drop your resume here' : 'Drag & drop or click to upload'}</p>
                  <p className="text-sm text-muted-foreground mt-1">PDF, DOC, or DOCX format</p>
                </div>
                <Button type="button" variant="outline" size="sm">Choose File</Button>
              </div>
            )}
          </div>
          {user?.resumeUrl && (
            <div className="mt-3 flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <CheckCircle className="h-4 w-4" />
              Resume uploaded successfully
            </div>
          )}
        </CardContent>
      </Card>

      {(parsedData || user?.skills?.length) && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" /> AI-Extracted Skills
              </CardTitle>
              <CardDescription>Skills automatically detected from your resume</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(parsedData?.skills || user?.skills || []).map((skill: string) => (
                  <Badge key={skill} variant="secondary" className="text-sm px-3 py-1">{skill}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {parsedData?.summary && (
            <Card>
              <CardHeader><CardTitle>Professional Summary</CardTitle></CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{parsedData.summary}</p>
              </CardContent>
            </Card>
          )}

          {parsedData?.experience?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-primary" /> Work Experience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {parsedData.experience.map((exp: any, i: number) => (
                    <div key={i} className="border-l-2 border-primary/30 pl-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">{exp.role}</p>
                          <p className="text-sm text-muted-foreground">{exp.company}</p>
                        </div>
                        <Badge variant="outline" className="text-xs shrink-0">{exp.duration || `${exp.startDate} - ${exp.endDate}`}</Badge>
                      </div>
                      {exp.description && <p className="text-sm mt-2 text-muted-foreground">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {parsedData?.education?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" /> Education
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {parsedData.education.map((edu: any, i: number) => (
                    <div key={i} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{edu.degree} {edu.field && `in ${edu.field}`}</p>
                        <p className="text-sm text-muted-foreground">{edu.institution}</p>
                      </div>
                      {edu.year && <Badge variant="outline" className="text-xs">{edu.year}</Badge>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {parsedData?.certifications?.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Certifications</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {parsedData.certifications.map((cert: string) => (
                    <Badge key={cert} variant="secondary">{cert}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
